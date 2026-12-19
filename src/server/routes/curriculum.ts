import { Router } from 'express';
import { getDb } from '../db/index.js';
import { safeJsonParse } from '../db/adapter.js';
import { optionalAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import type { DryRunStep, LearningStage, SyntaxExample, TopicDetail, TopicSummary } from '../../shared/types.js';

const router = Router();

router.get('/stages', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user?.id ?? null;

  const stages = await db.query<{
    id: string;
    slug: string;
    stage_number: number;
    title: string;
    description: string;
    icon: string;
    order_index: number;
    is_published: number | boolean;
  }>(`SELECT * FROM learning_stages WHERE is_published = 1 ORDER BY stage_number ASC, order_index ASC`);

  const topics = await db.query<{
    id: string;
    stage_id: string;
    slug: string;
    title: string;
    summary: string;
    min_practice_required: number;
    mastery_accuracy_threshold: number;
    order_index: number;
    is_published: number | boolean;
    question_count: number;
    solved_count: number;
    attempted_count: number;
    is_unlocked: number | boolean | null;
    is_mastered: number | boolean | null;
    accuracy_pct: number | null;
    assessment_best_score: number | null;
  }>(
    userId
      ? `SELECT t.id, t.stage_id, t.slug, t.title, t.summary, t.min_practice_required,
                t.mastery_accuracy_threshold, t.order_index, t.is_published,
                (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id AND q.is_published = 1 AND q.is_archived = 0) AS question_count,
                (SELECT COUNT(*) FROM user_progress up JOIN questions q ON q.id = up.question_id WHERE q.topic_id = t.id AND up.user_id = ? AND up.status = 'solved') AS solved_count,
                (SELECT COUNT(*) FROM user_progress up JOIN questions q ON q.id = up.question_id WHERE q.topic_id = t.id AND up.user_id = ? AND up.attempts_count > 0) AS attempted_count,
                tm.is_unlocked, tm.is_mastered, tm.accuracy_pct, tm.assessment_best_score
         FROM topics t
         LEFT JOIN topic_mastery tm ON tm.topic_id = t.id AND tm.user_id = ?
         WHERE t.is_published = 1
         ORDER BY t.order_index ASC`
      : `SELECT t.id, t.stage_id, t.slug, t.title, t.summary, t.min_practice_required,
                t.mastery_accuracy_threshold, t.order_index, t.is_published,
                (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id AND q.is_published = 1 AND q.is_archived = 0) AS question_count,
                0 AS solved_count, 0 AS attempted_count,
                NULL AS is_unlocked, NULL AS is_mastered, 0 AS accuracy_pct, NULL AS assessment_best_score
         FROM topics t
         WHERE t.is_published = 1
         ORDER BY t.order_index ASC`,
    userId ? [userId, userId, userId] : []
  );

  const topicsByStage = new Map<string, TopicSummary[]>();
  const isAdmin = req.user?.role === 'admin';
  let globalIdx = 0;

  // Map in stage order for accurate default unlock when unauthenticated
  const stageOrderMap = new Map(stages.map((s) => [s.id, s.stage_number]));
  const sortedTopics = [...topics].sort((a, b) => {
    const sa = stageOrderMap.get(a.stage_id) ?? 0;
    const sb = stageOrderMap.get(b.stage_id) ?? 0;
    return sa !== sb ? sa - sb : a.order_index - b.order_index;
  });

  for (const t of sortedTopics) {
    const unlocked = isAdmin
      ? true
      : t.is_unlocked !== null && t.is_unlocked !== undefined
      ? Boolean(t.is_unlocked)
      : globalIdx < 2;
    globalIdx++;

    const summary: TopicSummary = {
      id: t.id,
      stageId: t.stage_id,
      slug: t.slug,
      title: t.title,
      summary: t.summary,
      minPracticeRequired: Number(t.min_practice_required),
      masteryAccuracyThreshold: Number(t.mastery_accuracy_threshold),
      orderIndex: Number(t.order_index),
      isPublished: Boolean(t.is_published),
      questionCount: Number(t.question_count),
      solvedCount: Number(t.solved_count),
      attemptedCount: Number(t.attempted_count),
      isUnlocked: unlocked,
      isMastered: Boolean(t.is_mastered),
      accuracyPct: Number(t.accuracy_pct || 0),
      assessmentBestScore:
        t.assessment_best_score !== null && t.assessment_best_score !== undefined
          ? Number(t.assessment_best_score)
          : null,
    };
    const arr = topicsByStage.get(t.stage_id) || [];
    arr.push(summary);
    topicsByStage.set(t.stage_id, arr);
  }

  const result: LearningStage[] = stages.map((s) => {
    const stageTopics = topicsByStage.get(s.id) || [];
    return {
      id: s.id,
      slug: s.slug,
      stageNumber: Number(s.stage_number),
      title: s.title,
      description: s.description,
      icon: s.icon,
      orderIndex: Number(s.order_index),
      isPublished: Boolean(s.is_published),
      topics: stageTopics,
      questionCount: stageTopics.reduce((acc, t) => acc + t.questionCount, 0),
      solvedCount: stageTopics.reduce((acc, t) => acc + t.solvedCount, 0),
    };
  });

  res.json({ stages: result });
});

router.get('/topics/:slug', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user?.id ?? null;

  const t = await db.queryOne<{
    id: string;
    stage_id: string;
    stage_number: number;
    stage_title: string;
    slug: string;
    title: string;
    summary: string;
    lesson_markdown: string;
    syntax_examples_json: string;
    dry_run_json: string;
    common_pitfalls_json: string;
    min_practice_required: number;
    mastery_accuracy_threshold: number;
    order_index: number;
    is_published: number | boolean;
  }>(
    `SELECT t.*, s.stage_number, s.title AS stage_title
     FROM topics t
     JOIN learning_stages s ON s.id = t.stage_id
     WHERE t.slug = ? AND t.is_published = 1`,
    [req.params.slug]
  );

  if (!t) {
    res.status(404).json({ error: 'Topic not found.' });
    return;
  }

  const subtopics = await db.query<{
    id: string;
    topic_id: string;
    slug: string;
    title: string;
    description: string;
    order_index: number;
  }>(`SELECT * FROM subtopics WHERE topic_id = ? ORDER BY order_index ASC`, [t.id]);

  const mastery = userId
    ? await db.queryOne<{
        is_unlocked: number | boolean;
        is_mastered: number | boolean;
        accuracy_pct: number;
        assessment_best_score: number | null;
      }>(`SELECT is_unlocked, is_mastered, accuracy_pct, assessment_best_score FROM topic_mastery WHERE user_id = ? AND topic_id = ?`, [
        userId,
        t.id,
      ])
    : null;

  const questions = await db.query<{
    id: string;
    code: string;
    topic_id: string;
    subtopic_id: string | null;
    subtopic_title: string | null;
    title: string;
    slug: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
    expected_time_complexity: string;
    expected_space_complexity: string;
    tags_json: string;
    is_published: number | boolean;
    is_archived: number | boolean;
    verification_status: TopicDetail['questions'][number]['verificationStatus'];
    user_status: 'not_started' | 'attempted' | 'solved' | null;
    attempts_count: number | null;
    best_time_ms: number | null;
    hints_used_count: number | null;
    is_saved: number | null;
    ext_count: number;
  }>(
    userId
      ? `SELECT q.*, st.title AS subtopic_title,
                up.status AS user_status, up.attempts_count, up.best_time_ms, up.hints_used_count,
                (SELECT COUNT(*) FROM saved_questions sq WHERE sq.user_id = ? AND sq.question_id = q.id) AS is_saved,
                (SELECT COUNT(*) FROM external_problem_refs er WHERE er.question_id = q.id) AS ext_count
         FROM questions q
         LEFT JOIN subtopics st ON st.id = q.subtopic_id
         LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?
         WHERE q.topic_id = ? AND q.is_published = 1 AND q.is_archived = 0
         ORDER BY q.difficulty_level ASC, q.code ASC`
      : `SELECT q.*, st.title AS subtopic_title,
                'not_started' AS user_status, 0 AS attempts_count, NULL AS best_time_ms, 0 AS hints_used_count,
                0 AS is_saved,
                (SELECT COUNT(*) FROM external_problem_refs er WHERE er.question_id = q.id) AS ext_count
         FROM questions q
         LEFT JOIN subtopics st ON st.id = q.subtopic_id
         WHERE q.topic_id = ? AND q.is_published = 1 AND q.is_archived = 0
         ORDER BY q.difficulty_level ASC, q.code ASC`,
    userId ? [userId, userId, t.id] : [t.id]
  );

  const detail: TopicDetail = {
    id: t.id,
    stageId: t.stage_id,
    stageNumber: Number(t.stage_number),
    stageTitle: t.stage_title,
    slug: t.slug,
    title: t.title,
    summary: t.summary,
    lessonMarkdown: t.lesson_markdown,
    syntaxExamples: safeJsonParse<SyntaxExample[]>(t.syntax_examples_json, []),
    dryRun: safeJsonParse<DryRunStep[]>(t.dry_run_json, []),
    commonPitfalls: safeJsonParse<string[]>(t.common_pitfalls_json, []),
    minPracticeRequired: Number(t.min_practice_required),
    masteryAccuracyThreshold: Number(t.mastery_accuracy_threshold),
    orderIndex: Number(t.order_index),
    isPublished: Boolean(t.is_published),
    questionCount: questions.length,
    solvedCount: questions.filter((q) => q.user_status === 'solved').length,
    attemptedCount: questions.filter((q) => Number(q.attempts_count || 0) > 0).length,
    isUnlocked: req.user?.role === 'admin' || (mastery ? Boolean(mastery.is_unlocked) : Number(t.stage_number) === 1),
    isMastered: mastery ? Boolean(mastery.is_mastered) : false,
    accuracyPct: mastery ? Number(mastery.accuracy_pct || 0) : 0,
    assessmentBestScore:
      mastery?.assessment_best_score !== null && mastery?.assessment_best_score !== undefined
        ? Number(mastery.assessment_best_score)
        : null,
    subtopics: subtopics.map((st) => ({
      id: st.id,
      topicId: st.topic_id,
      slug: st.slug,
      title: st.title,
      description: st.description,
      orderIndex: Number(st.order_index),
    })),
    questions: questions.map((q) => ({
      id: q.id,
      code: q.code,
      topicId: q.topic_id,
      topicTitle: t.title,
      topicSlug: t.slug,
      stageId: t.stage_id,
      stageNumber: Number(t.stage_number),
      stageTitle: t.stage_title,
      subtopicId: q.subtopic_id,
      subtopicTitle: q.subtopic_title,
      title: q.title,
      slug: q.slug,
      difficultyLevel: Number(q.difficulty_level),
      difficultyBand: q.difficulty_band,
      expectedTimeComplexity: q.expected_time_complexity,
      expectedSpaceComplexity: q.expected_space_complexity,
      tags: safeJsonParse<string[]>(q.tags_json, []),
      isPublished: Boolean(q.is_published),
      isArchived: Boolean(q.is_archived),
      verificationStatus: q.verification_status,
      userStatus: q.user_status || 'not_started',
      isSaved: Boolean(q.is_saved),
      attemptsCount: Number(q.attempts_count || 0),
      bestTimeMs: q.best_time_ms !== null ? Number(q.best_time_ms) : null,
      hintsUsedCount: Number(q.hints_used_count || 0),
      externalRefCount: Number(q.ext_count || 0),
    })),
  };

  res.json({ topic: detail });
});

export default router;
