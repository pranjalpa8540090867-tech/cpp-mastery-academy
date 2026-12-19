import { Router } from 'express';
import { getDb } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getUserProfile } from '../services/authService.js';
import { getRunnerSummary } from '../services/cppRunner.js';
import { getActiveAiProviderLabel } from '../services/aiService.js';
import { todayIsoDate } from '../services/masteryService.js';
import type { DashboardDTO } from '../../shared/types.js';

const router = Router();

router.get('/dashboard', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;
  const profile = await getUserProfile(db, userId);
  if (!profile) {
    res.status(404).json({ error: 'Profile not found.' });
    return;
  }

  const bandRows = await db.query<{
    difficulty_band: 'easy' | 'medium' | 'hard';
    total: number;
    solved: number;
  }>(
    `SELECT q.difficulty_band,
            COUNT(*) AS total,
            COUNT(CASE WHEN up.status = 'solved' THEN 1 END) AS solved
     FROM questions q
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
     WHERE q.is_published = 1 AND q.is_archived = 0
     GROUP BY q.difficulty_band`,
    [userId]
  );

  let easyTotal = 0, easySolved = 0, mediumTotal = 0, mediumSolved = 0, hardTotal = 0, hardSolved = 0;
  for (const r of bandRows) {
    if (r.difficulty_band === 'easy') { easyTotal = Number(r.total); easySolved = Number(r.solved); }
    if (r.difficulty_band === 'medium') { mediumTotal = Number(r.total); mediumSolved = Number(r.solved); }
    if (r.difficulty_band === 'hard') { hardTotal = Number(r.total); hardSolved = Number(r.solved); }
  }
  const totalQuestions = easyTotal + mediumTotal + hardTotal;
  const solvedCount = easySolved + mediumSolved + hardSolved;

  const attemptedRow = await db.queryOne<{ cnt: number; time_sec: number }>(
    `SELECT COUNT(*) AS cnt, COALESCE(SUM(total_time_sec), 0) AS time_sec
     FROM user_progress WHERE user_id = ? AND attempts_count > 0`,
    [userId]
  );
  const accRow = await db.queryOne<{ total: number; ac: number }>(
    `SELECT COUNT(*) AS total,
            COUNT(CASE WHEN status = 'accepted' THEN 1 END) AS ac
     FROM user_submissions WHERE user_id = ? AND is_submit = 1`,
    [userId]
  );

  const totalSubs = Number(accRow?.total || 0);
  const acSubs = Number(accRow?.ac || 0);
  const accuracyPct = totalSubs > 0 ? Math.round((acSubs / totalSubs) * 100) : 0;

  const today = todayIsoDate();
  const todayRow = await db.queryOne<{ solved_count: number }>(
    `SELECT solved_count FROM daily_activity WHERE user_id = ? AND activity_date = ?`,
    [userId, today]
  );

  const revRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM revision_items WHERE user_id = ? AND resolved = 0 AND due_date <= ?`,
    [userId, today]
  );

  // Build 7-day activity window
  const weeklyActivity: DashboardDTO['weeklyActivity'] = [];
  const activityRows = await db.query<{
    activity_date: string;
    solved_count: number;
    submission_count: number;
    minutes_spent: number;
  }>(`SELECT * FROM daily_activity WHERE user_id = ? ORDER BY activity_date DESC LIMIT 30`, [userId]);
  const actMap = new Map(activityRows.map((a) => [String(a.activity_date).slice(0, 10), a]));

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const hit = actMap.get(key);
    weeklyActivity.push({
      date: key,
      label: days[d.getUTCDay()],
      solved: Number(hit?.solved_count || 0),
      submissions: Number(hit?.submission_count || 0),
      minutes: Number(hit?.minutes_spent || 0),
    });
  }

  const topicRows = await db.query<{
    topic_id: string;
    topic_title: string;
    stage_number: number;
    solved: number;
    total: number;
    accuracy_pct: number | null;
    is_mastered: number | boolean | null;
    is_unlocked: number | boolean | null;
    weak_score: number | null;
  }>(
    `SELECT t.id AS topic_id, t.title AS topic_title, s.stage_number,
            (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id AND q.is_published = 1 AND q.is_archived = 0) AS total,
            (SELECT COUNT(*) FROM user_progress up JOIN questions q ON q.id = up.question_id WHERE q.topic_id = t.id AND up.user_id = ? AND up.status = 'solved') AS solved,
            tm.accuracy_pct, tm.is_mastered, tm.is_unlocked, tm.weak_score
     FROM topics t
     JOIN learning_stages s ON s.id = t.stage_id
     LEFT JOIN topic_mastery tm ON tm.topic_id = t.id AND tm.user_id = ?
     WHERE t.is_published = 1
     ORDER BY s.stage_number ASC, t.order_index ASC`,
    [userId, userId]
  );

  const topicPerformance = topicRows.map((t, idx) => ({
    topicId: t.topic_id,
    topicTitle: t.topic_title,
    stageNumber: Number(t.stage_number),
    solved: Number(t.solved),
    total: Number(t.total),
    accuracyPct: Number(t.accuracy_pct || 0),
    isMastered: Boolean(t.is_mastered),
    isUnlocked: t.is_unlocked !== null && t.is_unlocked !== undefined ? Boolean(t.is_unlocked) : idx < 2,
  }));

  const weakAreas = topicRows
    .filter((t) => Number(t.weak_score || 0) >= 20 || (Number(t.solved) > 0 && Number(t.accuracy_pct || 0) < 80))
    .sort((a, b) => Number(b.weak_score || 0) - Number(a.weak_score || 0))
    .slice(0, 5)
    .map((t) => ({
      topicId: t.topic_id,
      topicTitle: t.topic_title,
      accuracyPct: Number(t.accuracy_pct || 0),
      reason:
        Number(t.accuracy_pct || 0) < 60
          ? 'Low accuracy — revisit lesson & Level 1–2 drills'
          : 'Needs higher mastery score (target ≥ 80%)',
    }));

  const recentSubs = await db.query<{
    id: string;
    question_id: string;
    question_code: string;
    question_title: string;
    code: string;
    language_std: 'cpp14' | 'cpp17' | 'cpp20';
    status: DashboardDTO['recentSubmissions'][number]['status'];
    passed_count: number;
    total_count: number;
    execution_time_ms: number;
    memory_kb: number;
    compile_output: string | null;
    is_submit: number | boolean;
    time_spent_sec: number;
    hints_used: number;
    created_at: string;
  }>(
    `SELECT s.*, q.code AS question_code, q.title AS question_title
     FROM user_submissions s JOIN questions q ON q.id = s.question_id
     WHERE s.user_id = ?
     ORDER BY s.created_at DESC LIMIT 8`,
    [userId]
  );

  // Recommend next unsolved question from lowest unlocked topic & lowest difficulty
  const rec = await db.queryOne<{
    id: string;
    code: string;
    title: string;
    slug: string;
    topic_title: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
  }>(
    `SELECT q.id, q.code, q.title, q.slug, t.title AS topic_title, q.difficulty_level, q.difficulty_band
     FROM questions q
     JOIN topics t ON t.id = q.topic_id
     JOIN learning_stages s ON s.id = t.stage_id
     LEFT JOIN topic_mastery tm ON tm.topic_id = t.id AND tm.user_id = ?
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
     WHERE q.is_published = 1 AND q.is_archived = 0
       AND (up.status IS NULL OR up.status != 'solved')
     ORDER BY COALESCE(tm.is_unlocked, CASE WHEN s.stage_number = 1 THEN 1 ELSE 0 END) DESC,
              s.stage_number ASC, t.order_index ASC, q.difficulty_level ASC
     LIMIT 1`,
    [userId, userId]
  );

  const currentStage = profile.currentStageId
    ? await db.queryOne<{ id: string; stage_number: number; title: string }>(
        `SELECT id, stage_number, title FROM learning_stages WHERE id = ?`,
        [profile.currentStageId]
      )
    : await db.queryOne<{ id: string; stage_number: number; title: string }>(
        `SELECT id, stage_number, title FROM learning_stages ORDER BY stage_number ASC LIMIT 1`
      );

  const currentTopic = profile.currentTopicId
    ? await db.queryOne<{ id: string; slug: string; title: string }>(
        `SELECT id, slug, title FROM topics WHERE id = ?`,
        [profile.currentTopicId]
      )
    : await db.queryOne<{ id: string; slug: string; title: string }>(
        `SELECT id, slug, title FROM topics ORDER BY order_index ASC LIMIT 1`
      );

  const achRows = await db.query<{
    code: string;
    title: string;
    description: string;
    icon: string;
    unlocked_at: string;
  }>(`SELECT code, title, description, icon, unlocked_at FROM user_achievements WHERE user_id = ? ORDER BY unlocked_at DESC`, [
    userId,
  ]);

  const runner = await getRunnerSummary();

  const payload: DashboardDTO = {
    profile,
    overallProgressPct: totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0,
    totalQuestions,
    solvedCount,
    attemptedCount: Number(attemptedRow?.cnt || 0),
    easySolved,
    easyTotal,
    mediumSolved,
    mediumTotal,
    hardSolved,
    hardTotal,
    accuracyPct,
    timeSpentMin: Math.round(Number(attemptedRow?.time_sec || 0) / 60),
    todaySolved: Number(todayRow?.solved_count || 0),
    pendingRevisionsCount: Number(revRow?.cnt || 0),
    currentStage: currentStage
      ? { id: currentStage.id, stageNumber: Number(currentStage.stage_number), title: currentStage.title }
      : null,
    currentTopic: currentTopic
      ? { id: currentTopic.id, slug: currentTopic.slug, title: currentTopic.title }
      : null,
    weeklyActivity,
    topicPerformance,
    weakAreas,
    recentSubmissions: recentSubs.map((r) => ({
      id: r.id,
      questionId: r.question_id,
      questionCode: r.question_code,
      questionTitle: r.question_title,
      code: r.code,
      languageStd: r.language_std,
      status: r.status,
      passedCount: Number(r.passed_count),
      totalCount: Number(r.total_count),
      executionTimeMs: Number(r.execution_time_ms),
      memoryKb: Number(r.memory_kb),
      compileOutput: r.compile_output,
      isSubmit: Boolean(r.is_submit),
      timeSpentSec: Number(r.time_spent_sec),
      hintsUsed: Number(r.hints_used),
      createdAt: String(r.created_at),
    })),
    recommendedNext: rec
      ? {
          id: rec.id,
          code: rec.code,
          title: rec.title,
          slug: rec.slug,
          topicTitle: rec.topic_title,
          difficultyLevel: Number(rec.difficulty_level),
          difficultyBand: rec.difficulty_band,
        }
      : null,
    achievements: achRows.map((a) => ({
      code: a.code,
      title: a.title,
      description: a.description,
      icon: a.icon,
      unlockedAt: String(a.unlocked_at),
    })),
    systemStatus: {
      dbProvider: db.provider,
      runnerProvider: runner.provider,
      aiProvider: getActiveAiProviderLabel(),
      compilerInfo: runner.compilerInfo,
    },
  };

  res.json(payload);
});

router.get('/analytics', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;

  const byLevel = await db.query<{ level: number; total: number; solved: number }>(
    `SELECT q.difficulty_level AS level,
            COUNT(*) AS total,
            COUNT(CASE WHEN up.status = 'solved' THEN 1 END) AS solved
     FROM questions q
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
     WHERE q.is_published = 1 AND q.is_archived = 0
     GROUP BY q.difficulty_level
     ORDER BY q.difficulty_level ASC`,
    [userId]
  );

  const byStage = await db.query<{ stage_number: number; title: string; total: number; solved: number }>(
    `SELECT s.stage_number, s.title,
            COUNT(q.id) AS total,
            COUNT(CASE WHEN up.status = 'solved' THEN 1 END) AS solved
     FROM learning_stages s
     LEFT JOIN topics t ON t.stage_id = s.id
     LEFT JOIN questions q ON q.topic_id = t.id AND q.is_published = 1 AND q.is_archived = 0
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
     GROUP BY s.stage_number, s.title
     ORDER BY s.stage_number ASC`,
    [userId]
  );

  const verdicts = await db.query<{ status: string; cnt: number }>(
    `SELECT status, COUNT(*) AS cnt FROM user_submissions WHERE user_id = ? GROUP BY status`,
    [userId]
  );

  const hintStats = await db.queryOne<{ solved: number; without_hints: number; avg_attempts: number }>(
    `SELECT COUNT(*) AS solved,
            COUNT(CASE WHEN hints_used_count = 0 THEN 1 END) AS without_hints,
            COALESCE(AVG(attempts_count), 0) AS avg_attempts
     FROM user_progress WHERE user_id = ? AND status = 'solved'`,
    [userId]
  );

  res.json({
    byLevel: byLevel.map((r) => ({
      level: `L${r.level}`,
      total: Number(r.total),
      solved: Number(r.solved),
    })),
    byStage: byStage.map((r) => ({
      stage: `S${r.stage_number}`,
      title: r.title,
      total: Number(r.total),
      solved: Number(r.solved),
      pct: Number(r.total) > 0 ? Math.round((Number(r.solved) / Number(r.total)) * 100) : 0,
    })),
    verdicts: verdicts.map((v) => ({ status: v.status, count: Number(v.cnt) })),
    independence: {
      solved: Number(hintStats?.solved || 0),
      withoutHints: Number(hintStats?.without_hints || 0),
      avgAttempts: Number(Number(hintStats?.avg_attempts || 0).toFixed(2)),
    },
  });
});

export default router;
