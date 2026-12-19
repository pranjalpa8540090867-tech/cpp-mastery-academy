import crypto from 'node:crypto';
import type { DbAdapter } from '../db/adapter.js';

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function recordDailyActivity(
  db: DbAdapter,
  userId: string,
  delta: { solved?: number; submissions?: number; minutes?: number }
): Promise<{ streakCurrent: number; streakLongest: number }> {
  const today = todayIsoDate();
  const existing = await db.queryOne<{
    solved_count: number;
    submission_count: number;
    minutes_spent: number;
  }>(
    `SELECT solved_count, submission_count, minutes_spent FROM daily_activity WHERE user_id = ? AND activity_date = ?`,
    [userId, today]
  );

  if (existing) {
    await db.execute(
      `UPDATE daily_activity
       SET solved_count = ?, submission_count = ?, minutes_spent = ?
       WHERE user_id = ? AND activity_date = ?`,
      [
        Number(existing.solved_count) + (delta.solved || 0),
        Number(existing.submission_count) + (delta.submissions || 0),
        Number(existing.minutes_spent) + (delta.minutes || 0),
        userId,
        today,
      ]
    );
  } else {
    await db.execute(
      `INSERT INTO daily_activity (user_id, activity_date, solved_count, submission_count, minutes_spent)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, today, delta.solved || 0, delta.submissions || 0, delta.minutes || 0]
    );
  }

  const profile = await db.queryOne<{
    streak_current: number;
    streak_longest: number;
    last_active_date: string | null;
  }>(
    `SELECT streak_current, streak_longest, last_active_date FROM user_profiles WHERE user_id = ?`,
    [userId]
  );

  let streakCurrent = Number(profile?.streak_current || 0);
  let streakLongest = Number(profile?.streak_longest || 0);
  const last = profile?.last_active_date ? String(profile.last_active_date).slice(0, 10) : null;

  if (last !== today) {
    const yesterday = addDaysIso(-1);
    streakCurrent = last === yesterday ? streakCurrent + 1 : 1;
    streakLongest = Math.max(streakLongest, streakCurrent);
    await db.execute(
      `UPDATE user_profiles SET streak_current = ?, streak_longest = ?, last_active_date = ? WHERE user_id = ?`,
      [streakCurrent, streakLongest, today, userId]
    );
  }

  return { streakCurrent, streakLongest };
}

/**
 * SM-2 Spaced Repetition Update
 * quality: 0-5 (0-2 = missed/hard, 3 = with hints, 4 = clean pass, 5 = effortless)
 */
export async function scheduleRevision(
  db: DbAdapter,
  userId: string,
  questionId: string,
  reason: 'wrong_answer' | 'hint_heavy' | 'manual' | 'assessment_miss',
  quality: number
): Promise<void> {
  const existing = await db.queryOne<{
    id: string;
    ease_factor: number;
    interval_days: number;
    repetitions: number;
  }>(
    `SELECT id, ease_factor, interval_days, repetitions FROM revision_items WHERE user_id = ? AND question_id = ?`,
    [userId, questionId]
  );

  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const nowIso = new Date().toISOString();

  if (!existing) {
    const interval = q >= 4 ? 4 : q === 3 ? 2 : 1;
    await db.execute(
      `INSERT INTO revision_items (id, user_id, question_id, reason, ease_factor, interval_days, repetitions, due_date, last_reviewed_at, resolved)
       VALUES (?, ?, ?, ?, 2.5, ?, ?, ?, ?, 0)`,
      [crypto.randomUUID(), userId, questionId, reason, interval, q >= 3 ? 1 : 0, addDaysIso(interval), nowIso]
    );
    return;
  }

  let ef = Number(existing.ease_factor || 2.5);
  let reps = Number(existing.repetitions || 0);
  let interval = Number(existing.interval_days || 1);

  if (q < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 3;
    else interval = Math.round(interval * ef);
    reps += 1;
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  const resolved = reps >= 3 && q >= 4 ? 1 : 0;
  await db.execute(
    `UPDATE revision_items
     SET reason = ?, ease_factor = ?, interval_days = ?, repetitions = ?, due_date = ?, last_reviewed_at = ?, resolved = ?
     WHERE id = ?`,
    [reason, Number(ef.toFixed(2)), interval, reps, addDaysIso(interval), nowIso, resolved, existing.id]
  );
}

export async function recomputeTopicMastery(
  db: DbAdapter,
  userId: string,
  topicId: string
): Promise<{ newlyMasteredTopic: string | null; newlyUnlockedTopics: string[] }> {
  const topic = await db.queryOne<{
    id: string;
    title: string;
    stage_id: string;
    order_index: number;
    min_practice_required: number;
    mastery_accuracy_threshold: number;
  }>(
    `SELECT id, title, stage_id, order_index, min_practice_required, mastery_accuracy_threshold
     FROM topics WHERE id = ?`,
    [topicId]
  );
  if (!topic) return { newlyMasteredTopic: null, newlyUnlockedTopics: [] };

  const stats = await db.queryOne<{
    solved_count: number;
    attempted_count: number;
    total_submissions: number;
    accepted_submissions: number;
  }>(
    `SELECT
       COUNT(DISTINCT CASE WHEN up.status = 'solved' THEN q.id END) AS solved_count,
       COUNT(DISTINCT CASE WHEN up.attempts_count > 0 THEN q.id END) AS attempted_count,
       (SELECT COUNT(*) FROM user_submissions s JOIN questions qq ON qq.id = s.question_id
        WHERE s.user_id = ? AND qq.topic_id = ? AND s.is_submit = 1) AS total_submissions,
       (SELECT COUNT(*) FROM user_submissions s JOIN questions qq ON qq.id = s.question_id
        WHERE s.user_id = ? AND qq.topic_id = ? AND s.is_submit = 1 AND s.status = 'accepted') AS accepted_submissions
     FROM questions q
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
     WHERE q.topic_id = ? AND q.is_published = 1 AND q.is_archived = 0`,
    [userId, topicId, userId, topicId, userId, topicId]
  );

  const bestAssessment = await db.queryOne<{ best_score: number | null }>(
    `SELECT MAX(aa.score_pct) AS best_score
     FROM assessment_attempts aa
     JOIN assessments a ON a.id = aa.assessment_id
     WHERE aa.user_id = ? AND a.topic_id = ?`,
    [userId, topicId]
  );

  const solved = Number(stats?.solved_count || 0);
  const totalSubs = Number(stats?.total_submissions || 0);
  const accSubs = Number(stats?.accepted_submissions || 0);
  const practiceAcc = totalSubs > 0 ? Math.round((accSubs / totalSubs) * 100) : 0;
  const assessScore = bestAssessment?.best_score !== null && bestAssessment?.best_score !== undefined
    ? Number(bestAssessment.best_score)
    : null;

  // Effective accuracy favors assessment if taken; otherwise submission accuracy
  const effectiveAcc = assessScore !== null ? Math.max(assessScore, Math.round((practiceAcc + assessScore) / 2)) : practiceAcc;
  const unresolvedMissesRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM revision_items r
     JOIN questions q ON q.id = r.question_id
     WHERE r.user_id = ? AND q.topic_id = ? AND r.resolved = 0 AND r.reason = 'wrong_answer'`,
    [userId, topicId]
  );
  const unresolvedMisses = Number(unresolvedMissesRow?.cnt || 0);
  const weakScore = Math.max(0, 100 - effectiveAcc) + unresolvedMisses * 10;

  const existingMastery = await db.queryOne<{ is_mastered: number | boolean; is_unlocked: number | boolean }>(
    `SELECT is_mastered, is_unlocked FROM topic_mastery WHERE user_id = ? AND topic_id = ?`,
    [userId, topicId]
  );
  const wasMastered = Boolean(existingMastery?.is_mastered);

  // Mastery rule: min practice solved AND >= accuracy threshold (80% default) AND unresolved misses <= 1
  const meetsPractice = solved >= Number(topic.min_practice_required);
  const meetsAccuracy =
    assessScore !== null
      ? assessScore >= Number(topic.mastery_accuracy_threshold)
      : practiceAcc >= Number(topic.mastery_accuracy_threshold) && solved >= Number(topic.min_practice_required);
  const isMastered = wasMastered || (meetsPractice && meetsAccuracy && unresolvedMisses <= 1);

  await db.execute(
    `INSERT INTO topic_mastery (user_id, topic_id, is_unlocked, is_mastered, practice_solved, practice_required, assessment_best_score, accuracy_pct, weak_score, mastered_at, updated_at)
     VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id, topic_id) DO UPDATE SET
       is_mastered = excluded.is_mastered,
       practice_solved = excluded.practice_solved,
       assessment_best_score = excluded.assessment_best_score,
       accuracy_pct = excluded.accuracy_pct,
       weak_score = excluded.weak_score,
       mastered_at = COALESCE(topic_mastery.mastered_at, excluded.mastered_at),
       updated_at = excluded.updated_at`,
    [
      userId,
      topicId,
      isMastered ? 1 : 0,
      solved,
      topic.min_practice_required,
      assessScore,
      effectiveAcc,
      weakScore,
      isMastered ? new Date().toISOString() : null,
      new Date().toISOString(),
    ]
  );

  const newlyUnlockedTopics: string[] = [];
  if (isMastered && !wasMastered) {
    // Find next topic in curriculum sequence and unlock it!
    const orderedTopics = await db.query<{ id: string; title: string; min_practice_required: number }>(
      `SELECT t.id, t.title, t.min_practice_required
       FROM topics t
       JOIN learning_stages s ON s.id = t.stage_id
       WHERE t.is_published = 1
       ORDER BY s.stage_number ASC, t.order_index ASC`
    );
    const idx = orderedTopics.findIndex((t) => t.id === topicId);
    if (idx >= 0) {
      const next = orderedTopics[idx + 1];
      if (next) {
        const nextExisting = await db.queryOne<{ is_unlocked: number | boolean }>(
          `SELECT is_unlocked FROM topic_mastery WHERE user_id = ? AND topic_id = ?`,
          [userId, next.id]
        );
        if (!nextExisting || !Boolean(nextExisting.is_unlocked)) {
          await db.execute(
            `INSERT INTO topic_mastery (user_id, topic_id, is_unlocked, is_mastered, practice_solved, practice_required)
             VALUES (?, ?, 1, 0, 0, ?)
             ON CONFLICT (user_id, topic_id) DO UPDATE SET is_unlocked = 1, updated_at = ?`,
            [userId, next.id, next.min_practice_required, new Date().toISOString()]
          );
          newlyUnlockedTopics.push(next.title);
          await db.execute(
            `UPDATE user_profiles SET current_topic_id = ? WHERE user_id = ?`,
            [next.id, userId]
          );
        }
      }
    }
    return { newlyMasteredTopic: topic.title, newlyUnlockedTopics };
  }

  return { newlyMasteredTopic: null, newlyUnlockedTopics };
}

const ACHIEVEMENTS: { code: string; title: string; description: string; icon: string; check: (s: AchStats) => boolean }[] = [
  { code: 'first_ac', title: 'Hello, Accepted!', description: 'Solved your first C++ problem with all tests passing.', icon: 'trophy', check: (s) => s.solved >= 1 },
  { code: 'solver_10', title: 'Momentum Builder', description: 'Solved 10 progressive C++ problems.', icon: 'flame', check: (s) => s.solved >= 10 },
  { code: 'solver_25', title: 'Problem Solver', description: 'Solved 25 C++ problems across stages.', icon: 'award', check: (s) => s.solved >= 25 },
  { code: 'solver_50', title: 'DSA Contender', description: 'Solved 50 C++ problems.', icon: 'medal', check: (s) => s.solved >= 50 },
  { code: 'streak_3', title: '3-Day Streak', description: 'Practiced C++ 3 consecutive days.', icon: 'zap', check: (s) => s.streak >= 3 },
  { code: 'streak_7', title: 'Week Warrior', description: 'Maintained a 7-day coding streak.', icon: 'calendar', check: (s) => s.streak >= 7 },
  { code: 'topic_master', title: 'First Mastery', description: 'Mastered an entire topic with ≥ 80% accuracy.', icon: 'star', check: (s) => s.masteredTopics >= 1 },
  { code: 'no_hints_5', title: 'Independent Thinker', description: 'Solved 5 problems without opening hints.', icon: 'brain', check: (s) => s.independentSolves >= 5 },
];

interface AchStats {
  solved: number;
  streak: number;
  masteredTopics: number;
  independentSolves: number;
}

export async function checkAndAwardAchievements(db: DbAdapter, userId: string): Promise<string[]> {
  const solvedRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM user_progress WHERE user_id = ? AND status = 'solved'`,
    [userId]
  );
  const indepRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM user_progress WHERE user_id = ? AND status = 'solved' AND hints_used_count = 0`,
    [userId]
  );
  const masteredRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM topic_mastery WHERE user_id = ? AND is_mastered = 1`,
    [userId]
  );
  const prof = await db.queryOne<{ streak_longest: number }>(
    `SELECT streak_longest FROM user_profiles WHERE user_id = ?`,
    [userId]
  );

  const stats: AchStats = {
    solved: Number(solvedRow?.cnt || 0),
    streak: Number(prof?.streak_longest || 0),
    masteredTopics: Number(masteredRow?.cnt || 0),
    independentSolves: Number(indepRow?.cnt || 0),
  };

  const unlocked: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!ach.check(stats)) continue;
    const exists = await db.queryOne<{ id: string }>(
      `SELECT id FROM user_achievements WHERE user_id = ? AND code = ?`,
      [userId, ach.code]
    );
    if (!exists) {
      await db.execute(
        `INSERT INTO user_achievements (id, user_id, code, title, description, icon, unlocked_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), userId, ach.code, ach.title, ach.description, ach.icon, new Date().toISOString()]
      );
      unlocked.push(ach.title);
    }
  }
  return unlocked;
}
