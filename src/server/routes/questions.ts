import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { safeJsonParse, type SqlParam } from '../db/adapter.js';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { scheduleRevision } from '../services/masteryService.js';
import type {
  ApproachDetail,
  EditorialDTO,
  QuestionDetail,
  QuestionListItem,
  VerificationStatus,
} from '../../shared/types.js';

const router = Router();

router.get('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user?.id ?? null;

  const { stage, topic, level, band, status, saved, search, platform, page, limit } = req.query as Record<
    string,
    string | undefined
  >;

  const where: string[] = ['q.is_published = 1', 'q.is_archived = 0'];
  const params: SqlParam[] = [];

  if (stage) {
    where.push('s.stage_number = ?');
    params.push(Number(stage));
  }
  if (topic) {
    where.push('(t.slug = ? OR t.id = ?)');
    params.push(topic, topic);
  }
  if (level) {
    where.push('q.difficulty_level = ?');
    params.push(Number(level));
  }
  if (band && ['easy', 'medium', 'hard'].includes(band)) {
    where.push('q.difficulty_band = ?');
    params.push(band);
  }
  if (search && search.trim()) {
    const like = `%${search.trim().toLowerCase()}%`;
    where.push('(LOWER(q.title) LIKE ? OR LOWER(q.code) LIKE ? OR LOWER(t.title) LIKE ? OR LOWER(q.tags_json) LIKE ?)');
    params.push(like, like, like, like);
  }
  if (platform && platform.trim()) {
    where.push('EXISTS (SELECT 1 FROM external_problem_refs er2 WHERE er2.question_id = q.id AND LOWER(er2.platform) LIKE ?)');
    params.push(`%${platform.trim().toLowerCase()}%`);
  }
  if (userId && saved === 'true') {
    where.push('EXISTS (SELECT 1 FROM saved_questions sq WHERE sq.user_id = ? AND sq.question_id = q.id)');
    params.push(userId);
  }
  if (userId && status && ['not_started', 'attempted', 'solved'].includes(status)) {
    if (status === 'not_started') {
      where.push("(up.status IS NULL OR up.status = 'not_started')");
    } else {
      where.push('up.status = ?');
      params.push(status);
    }
  }

  const pageNum = Math.max(1, Number(page || 1));
  const pageSize = Math.min(250, Math.max(5, Number(limit || 50)));
  const offset = (pageNum - 1) * pageSize;

  const baseFrom = userId
    ? `FROM questions q
       JOIN topics t ON t.id = q.topic_id
       JOIN learning_stages s ON s.id = t.stage_id
       LEFT JOIN subtopics st ON st.id = q.subtopic_id
       LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = ?`
    : `FROM questions q
       JOIN topics t ON t.id = q.topic_id
       JOIN learning_stages s ON s.id = t.stage_id
       LEFT JOIN subtopics st ON st.id = q.subtopic_id`;

  const countParams = userId ? [userId, ...params] : params;
  const totalRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt ${baseFrom} WHERE ${where.join(' AND ')}`,
    countParams
  );

  const selectCols = userId
    ? `q.*, t.title AS topic_title, t.slug AS topic_slug, s.id AS stage_id, s.stage_number, s.title AS stage_title,
       st.title AS subtopic_title,
       up.status AS user_status, up.attempts_count, up.best_time_ms, up.hints_used_count,
       (SELECT COUNT(*) FROM saved_questions sq WHERE sq.user_id = ? AND sq.question_id = q.id) AS is_saved,
       (SELECT COUNT(*) FROM external_problem_refs er WHERE er.question_id = q.id) AS ext_count`
    : `q.*, t.title AS topic_title, t.slug AS topic_slug, s.id AS stage_id, s.stage_number, s.title AS stage_title,
       st.title AS subtopic_title,
       'not_started' AS user_status, 0 AS attempts_count, NULL AS best_time_ms, 0 AS hints_used_count,
       0 AS is_saved,
       (SELECT COUNT(*) FROM external_problem_refs er WHERE er.question_id = q.id) AS ext_count`;

  const rowParams = userId ? [userId, userId, ...params, pageSize, offset] : [...params, pageSize, offset];

  const rows = await db.query<{
    id: string;
    code: string;
    topic_id: string;
    topic_title: string;
    topic_slug: string;
    stage_id: string;
    stage_number: number;
    stage_title: string;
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
    verification_status: VerificationStatus;
    user_status: 'not_started' | 'attempted' | 'solved' | null;
    attempts_count: number | null;
    best_time_ms: number | null;
    hints_used_count: number | null;
    is_saved: number | null;
    ext_count: number;
  }>(
    `SELECT ${selectCols} ${baseFrom}
     WHERE ${where.join(' AND ')}
     ORDER BY s.stage_number ASC, t.order_index ASC, q.difficulty_level ASC, q.code ASC
     LIMIT ? OFFSET ?`,
    rowParams
  );

  const qIds = rows.map((r) => r.id);
  const platformsByQ = new Map<string, string[]>();
  if (qIds.length > 0) {
    const allRefs = await db.query<{ question_id: string; platform: string }>(
      `SELECT DISTINCT question_id, platform FROM external_problem_refs`
    );
    for (const ref of allRefs) {
      const list = platformsByQ.get(ref.question_id) || [];
      if (!list.includes(ref.platform)) list.push(ref.platform);
      platformsByQ.set(ref.question_id, list);
    }
  }

  const items: QuestionListItem[] = rows.map((q) => ({
    id: q.id,
    code: q.code,
    topicId: q.topic_id,
    topicTitle: q.topic_title,
    topicSlug: q.topic_slug,
    stageId: q.stage_id,
    stageNumber: Number(q.stage_number),
    stageTitle: q.stage_title,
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
    platforms: platformsByQ.get(q.id) || [],
  }));

  res.json({
    questions: items,
    total: Number(totalRow?.cnt || 0),
    page: pageNum,
    pageSize,
  });
});

router.get('/:slugOrId', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user?.id ?? null;
  const key = req.params.slugOrId;

  const q = await db.queryOne<{
    id: string;
    code: string;
    topic_id: string;
    topic_title: string;
    topic_slug: string;
    stage_id: string;
    stage_number: number;
    stage_title: string;
    subtopic_id: string | null;
    subtopic_title: string | null;
    title: string;
    slug: string;
    statement: string;
    input_format: string;
    output_format: string;
    constraints_text: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
    expected_time_complexity: string;
    expected_space_complexity: string;
    starter_code: string;
    tags_json: string;
    verification_status: VerificationStatus;
    is_published: number | boolean;
    is_archived: number | boolean;
  }>(
    `SELECT q.*, t.title AS topic_title, t.slug AS topic_slug,
            s.id AS stage_id, s.stage_number, s.title AS stage_title,
            st.title AS subtopic_title
     FROM questions q
     JOIN topics t ON t.id = q.topic_id
     JOIN learning_stages s ON s.id = t.stage_id
     LEFT JOIN subtopics st ON st.id = q.subtopic_id
     WHERE (q.slug = ? OR q.id = ? OR LOWER(q.code) = LOWER(?))
       AND q.is_archived = 0`,
    [key, key, key]
  );

  if (!q) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }

  // Only return SAMPLE test cases to clients — NEVER expose hidden test cases!
  const sampleTests = await db.query<{
    id: string;
    question_id: string;
    input_data: string;
    expected_output: string;
    explanation: string | null;
    is_hidden: number | boolean;
    is_boundary: number | boolean;
    order_index: number;
    weight: number;
  }>(
    `SELECT * FROM test_cases WHERE question_id = ? AND is_hidden = 0 ORDER BY order_index ASC`,
    [q.id]
  );
  const hiddenRow = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM test_cases WHERE question_id = ? AND is_hidden = 1`,
    [q.id]
  );

  const hints = await db.query<{
    id: string;
    hint_order: number;
    category: 'clue' | 'concept' | 'approach' | 'guidance';
    content: string;
  }>(`SELECT id, hint_order, category, content FROM hints WHERE question_id = ? ORDER BY hint_order ASC`, [
    q.id,
  ]);

  const edRow = await db.queryOne<{
    intuition: string;
    brute_force_json: string | null;
    improved_json: string | null;
    optimal_json: string;
    pseudocode: string;
    dry_run_markdown: string;
    key_takeaways_json: string;
    common_mistakes_json: string;
  }>(`SELECT * FROM editorials WHERE question_id = ?`, [q.id]);

  const editorial: EditorialDTO | null = edRow
    ? {
        intuition: edRow.intuition,
        bruteForce: edRow.brute_force_json
          ? safeJsonParse<ApproachDetail | null>(edRow.brute_force_json, null)
          : null,
        improved: edRow.improved_json
          ? safeJsonParse<ApproachDetail | null>(edRow.improved_json, null)
          : null,
        optimal: safeJsonParse<ApproachDetail>(edRow.optimal_json, {
          title: 'Optimal Approach',
          summary: '',
          algorithm: [],
          code: '',
          timeComplexity: q.expected_time_complexity,
          spaceComplexity: q.expected_space_complexity,
        }),
        pseudocode: edRow.pseudocode,
        dryRunMarkdown: edRow.dry_run_markdown,
        keyTakeaways: safeJsonParse<string[]>(edRow.key_takeaways_json, []),
        commonMistakes: safeJsonParse<string[]>(edRow.common_mistakes_json, []),
      }
    : null;

  const refSols = await db.query<{
    id: string;
    question_id: string;
    label: string;
    language_std: 'cpp14' | 'cpp17' | 'cpp20';
    code: string;
    time_complexity: string;
    space_complexity: string;
    explanation: string;
    verification_status: VerificationStatus;
    is_primary: number | boolean;
    updated_at: string;
  }>(`SELECT * FROM reference_solutions WHERE question_id = ? ORDER BY is_primary DESC, label ASC`, [
    q.id,
  ]);

  const extRefs = await db.query<{
    id: string;
    question_id: string;
    platform: string;
    external_id: string;
    title: string;
    difficulty_label: string;
    section_label: string;
    url: string;
    concept_tags_json: string;
    attribution_note: string;
  }>(`SELECT * FROM external_problem_refs WHERE question_id = ? ORDER BY platform ASC`, [q.id]);

  const related = await db.query<{
    id: string;
    code: string;
    title: string;
    slug: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
    topic_title: string;
    user_status: 'not_started' | 'attempted' | 'solved' | null;
  }>(
    userId
      ? `SELECT q2.id, q2.code, q2.title, q2.slug, q2.difficulty_level, q2.difficulty_band,
                t2.title AS topic_title, up2.status AS user_status
         FROM questions q2
         JOIN topics t2 ON t2.id = q2.topic_id
         LEFT JOIN user_progress up2 ON up2.question_id = q2.id AND up2.user_id = ?
         WHERE q2.topic_id = ? AND q2.id != ? AND q2.is_published = 1 AND q2.is_archived = 0
         ORDER BY ABS(q2.difficulty_level - ?) ASC, q2.difficulty_level ASC
         LIMIT 5`
      : `SELECT q2.id, q2.code, q2.title, q2.slug, q2.difficulty_level, q2.difficulty_band,
                t2.title AS topic_title, 'not_started' AS user_status
         FROM questions q2
         JOIN topics t2 ON t2.id = q2.topic_id
         WHERE q2.topic_id = ? AND q2.id != ? AND q2.is_published = 1 AND q2.is_archived = 0
         ORDER BY ABS(q2.difficulty_level - ?) ASC, q2.difficulty_level ASC
         LIMIT 5`,
    userId ? [userId, q.topic_id, q.id, q.difficulty_level] : [q.topic_id, q.id, q.difficulty_level]
  );

  const prog = userId
    ? await db.queryOne<{
        status: 'not_started' | 'attempted' | 'solved';
        attempts_count: number;
        best_time_ms: number | null;
        hints_used_count: number;
        last_code: string | null;
      }>(
        `SELECT status, attempts_count, best_time_ms, hints_used_count, last_code
         FROM user_progress WHERE user_id = ? AND question_id = ?`,
        [userId, q.id]
      )
    : null;

  const savedRow = userId
    ? await db.queryOne<{ saved_at: string }>(
        `SELECT saved_at FROM saved_questions WHERE user_id = ? AND question_id = ?`,
        [userId, q.id]
      )
    : null;

  const masteryRow = userId
    ? await db.queryOne<{ is_unlocked: number | boolean }>(
        `SELECT is_unlocked FROM topic_mastery WHERE user_id = ? AND topic_id = ?`,
        [userId, q.topic_id]
      )
    : null;

  const detail: QuestionDetail = {
    id: q.id,
    code: q.code,
    topicId: q.topic_id,
    topicTitle: q.topic_title,
    topicSlug: q.topic_slug,
    stageId: q.stage_id,
    stageNumber: Number(q.stage_number),
    stageTitle: q.stage_title,
    subtopicId: q.subtopic_id,
    subtopicTitle: q.subtopic_title,
    title: q.title,
    slug: q.slug,
    statement: q.statement,
    inputFormat: q.input_format,
    outputFormat: q.output_format,
    constraintsText: q.constraints_text,
    difficultyLevel: Number(q.difficulty_level),
    difficultyBand: q.difficulty_band,
    expectedTimeComplexity: q.expected_time_complexity,
    expectedSpaceComplexity: q.expected_space_complexity,
    starterCode: q.starter_code,
    tags: safeJsonParse<string[]>(q.tags_json, []),
    isPublished: Boolean(q.is_published),
    isArchived: Boolean(q.is_archived),
    verificationStatus: q.verification_status,
    userStatus: prog?.status || 'not_started',
    isSaved: Boolean(savedRow),
    attemptsCount: Number(prog?.attempts_count || 0),
    bestTimeMs: prog?.best_time_ms !== null && prog?.best_time_ms !== undefined ? Number(prog.best_time_ms) : null,
    hintsUsedCount: Number(prog?.hints_used_count || 0),
    externalRefCount: extRefs.length,
    sampleTestCases: sampleTests.map((tc) => ({
      id: tc.id,
      questionId: tc.question_id,
      inputData: tc.input_data,
      expectedOutput: tc.expected_output,
      explanation: tc.explanation,
      isHidden: false,
      isBoundary: Boolean(tc.is_boundary),
      orderIndex: Number(tc.order_index),
      weight: Number(tc.weight),
    })),
    hiddenTestCount: Number(hiddenRow?.cnt || 0),
    hints: hints.map((h) => ({
      id: h.id,
      hintOrder: Number(h.hint_order),
      category: h.category,
      content: h.content,
    })),
    editorial,
    referenceSolutions: refSols.map((r) => ({
      id: r.id,
      questionId: r.question_id,
      label: r.label,
      languageStd: r.language_std,
      code: r.code,
      timeComplexity: r.time_complexity,
      spaceComplexity: r.space_complexity,
      explanation: r.explanation,
      verificationStatus: r.verification_status,
      isPrimary: Boolean(r.is_primary),
      updatedAt: String(r.updated_at),
    })),
    externalRefs: extRefs.map((e) => ({
      id: e.id,
      questionId: e.question_id,
      platform: e.platform,
      externalId: e.external_id,
      title: e.title,
      difficultyLabel: e.difficulty_label,
      sectionLabel: e.section_label,
      url: e.url,
      conceptTags: safeJsonParse<string[]>(e.concept_tags_json, []),
      attributionNote: e.attribution_note,
    })),
    relatedQuestions: related.map((r) => ({
      id: r.id,
      code: r.code,
      title: r.title,
      slug: r.slug,
      difficultyLevel: Number(r.difficulty_level),
      difficultyBand: r.difficulty_band,
      topicTitle: r.topic_title,
      userStatus: r.user_status || 'not_started',
    })),
    lastCode: prog?.last_code ?? null,
    isTopicUnlocked:
      req.user?.role === 'admin' || (masteryRow ? Boolean(masteryRow.is_unlocked) : Number(q.stage_number) === 1),
  };

  res.json({ question: detail });
});

router.post('/:id/save', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;
  const questionId = req.params.id;
  const exists = await db.queryOne<{ saved_at: string }>(
    `SELECT saved_at FROM saved_questions WHERE user_id = ? AND question_id = ?`,
    [userId, questionId]
  );
  if (exists) {
    await db.execute(`DELETE FROM saved_questions WHERE user_id = ? AND question_id = ?`, [
      userId,
      questionId,
    ]);
    res.json({ saved: false });
  } else {
    await db.execute(`INSERT INTO saved_questions (user_id, question_id) VALUES (?, ?)`, [
      userId,
      questionId,
    ]);
    res.json({ saved: true });
  }
});

router.post(
  '/:id/hint-used',
  requireAuth,
  validateBody(z.object({ hintLevel: z.number().int().min(1).max(4) })),
  async (req: AuthenticatedRequest, res) => {
    const db = await getDb();
    const userId = req.user!.id;
    const questionId = req.params.id;
    const { hintLevel } = req.body as { hintLevel: number };

    const existing = await db.queryOne<{ hints_used_count: number }>(
      `SELECT hints_used_count FROM user_progress WHERE user_id = ? AND question_id = ?`,
      [userId, questionId]
    );
    const nextHints = Math.max(Number(existing?.hints_used_count || 0), hintLevel);
    await db.execute(
      `INSERT INTO user_progress (user_id, question_id, status, hints_used_count, last_attempted_at)
       VALUES (?, ?, 'not_started', ?, ?)
       ON CONFLICT (user_id, question_id) DO UPDATE SET hints_used_count = ?`,
      [userId, questionId, nextHints, new Date().toISOString(), nextHints]
    );
    if (hintLevel >= 3) {
      await scheduleRevision(db, userId, questionId, 'hint_heavy', 3);
    }
    res.json({ hintsUsedCount: nextHints });
  }
);

router.post('/:id/revision', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  await scheduleRevision(db, req.user!.id, req.params.id, 'manual', 2);
  res.json({ queued: true });
});

export default router;
