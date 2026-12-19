import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { safeJsonParse } from '../db/adapter.js';
import { requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { slugify, validateBody } from '../middleware/validate.js';
import { bulkImportQuestions, parseCsvToQuestions } from '../services/importService.js';
import { verifyReferenceSolution } from '../services/verificationService.js';

const router = Router();
router.use(requireRole('admin'));

async function logAudit(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  const db = await getDb();
  await db.execute(
    `INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, metadata_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), actorId, action, entityType, entityId, JSON.stringify(metadata), new Date().toISOString()]
  );
}

router.get('/overview', async (_req, res) => {
  const db = await getDb();
  const qCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM questions WHERE is_archived = 0`);
  const verCount = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM questions WHERE verification_status = 'verified' AND is_archived = 0`
  );
  const pendCount = await db.queryOne<{ cnt: number }>(
    `SELECT COUNT(*) AS cnt FROM questions WHERE verification_status != 'verified' AND is_archived = 0`
  );
  const userCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM users`);
  const subCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM user_submissions`);
  const stageCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM learning_stages`);
  const topicCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM topics`);
  const extCount = await db.queryOne<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM external_problem_refs`);

  res.json({
    questionsTotal: Number(qCount?.cnt || 0),
    questionsVerified: Number(verCount?.cnt || 0),
    questionsPending: Number(pendCount?.cnt || 0),
    usersTotal: Number(userCount?.cnt || 0),
    submissionsTotal: Number(subCount?.cnt || 0),
    stagesTotal: Number(stageCount?.cnt || 0),
    topicsTotal: Number(topicCount?.cnt || 0),
    externalRefsTotal: Number(extCount?.cnt || 0),
  });
});

router.get('/questions', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    code: string;
    title: string;
    slug: string;
    topic_id: string;
    topic_title: string;
    stage_number: number;
    difficulty_level: number;
    difficulty_band: string;
    verification_status: string;
    is_published: number | boolean;
    is_archived: number | boolean;
    test_count: number;
    ref_sol_id: string | null;
  }>(
    `SELECT q.id, q.code, q.title, q.slug, q.topic_id, t.title AS topic_title, s.stage_number,
            q.difficulty_level, q.difficulty_band, q.verification_status, q.is_published, q.is_archived,
            (SELECT COUNT(*) FROM test_cases tc WHERE tc.question_id = q.id) AS test_count,
            (SELECT rs.id FROM reference_solutions rs WHERE rs.question_id = q.id ORDER BY rs.is_primary DESC LIMIT 1) AS ref_sol_id
     FROM questions q
     JOIN topics t ON t.id = q.topic_id
     JOIN learning_stages s ON s.id = t.stage_id
     ORDER BY s.stage_number ASC, t.order_index ASC, q.difficulty_level ASC, q.code ASC`
  );
  res.json({
    questions: rows.map((r) => ({
      id: r.id,
      code: r.code,
      title: r.title,
      slug: r.slug,
      topicId: r.topic_id,
      topicTitle: r.topic_title,
      stageNumber: Number(r.stage_number),
      difficultyLevel: Number(r.difficulty_level),
      difficultyBand: r.difficulty_band,
      verificationStatus: r.verification_status,
      isPublished: Boolean(r.is_published),
      isArchived: Boolean(r.is_archived),
      testCount: Number(r.test_count),
      primarySolutionId: r.ref_sol_id,
    })),
  });
});

const createQuestionSchema = z.object({
  code: z.string().min(2).max(40),
  topicId: z.string().min(1),
  title: z.string().min(3).max(200),
  statement: z.string().min(10),
  inputFormat: z.string().min(2),
  outputFormat: z.string().min(2),
  constraintsText: z.string().default('Standard constraints'),
  difficultyLevel: z.number().int().min(1).max(8),
  expectedTimeComplexity: z.string().default('O(N)'),
  expectedSpaceComplexity: z.string().default('O(1)'),
  starterCode: z
    .string()
    .default('#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n'),
  tags: z.array(z.string()).default([]),
  referenceSolution: z.string().optional(),
  sampleInput: z.string().optional(),
  sampleOutput: z.string().optional(),
  hiddenInput: z.string().optional(),
  hiddenOutput: z.string().optional(),
  hints: z.array(z.string()).default([]),
});

router.post(
  '/questions',
  validateBody(createQuestionSchema),
  async (req: AuthenticatedRequest, res) => {
    const b = req.body as z.infer<typeof createQuestionSchema>;
    const db = await getDb();
    const slug = slugify(`${b.code}-${b.title}`);

    const dup = await db.queryOne<{ id: string }>(
      `SELECT id FROM questions WHERE code = ? OR slug = ?`,
      [b.code, slug]
    );
    if (dup) {
      res.status(409).json({ error: 'A question with this code or slug already exists.' });
      return;
    }

    const qId = crypto.randomUUID();
    const band = b.difficultyLevel <= 3 ? 'easy' : b.difficultyLevel <= 6 ? 'medium' : 'hard';

    await db.transaction(async (tx) => {
      await tx.execute(
        `INSERT INTO questions (
          id, code, topic_id, title, slug, statement, input_format, output_format,
          constraints_text, difficulty_level, difficulty_band, expected_time_complexity,
          expected_space_complexity, starter_code, tags_json, verification_status, is_published, is_archived, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_verification', 1, 0, ?)`,
        [
          qId, b.code, b.topicId, b.title, slug, b.statement, b.inputFormat, b.outputFormat,
          b.constraintsText, b.difficultyLevel, band, b.expectedTimeComplexity,
          b.expectedSpaceComplexity, b.starterCode, JSON.stringify(b.tags), req.user!.id,
        ]
      );

      if (b.sampleOutput !== undefined) {
        await tx.execute(
          `INSERT INTO test_cases (id, question_id, input_data, expected_output, is_hidden, is_boundary, order_index, weight)
           VALUES (?, ?, ?, ?, 0, 0, 0, 1)`,
          [crypto.randomUUID(), qId, b.sampleInput ?? '', b.sampleOutput]
        );
      }
      if (b.hiddenOutput !== undefined) {
        await tx.execute(
          `INSERT INTO test_cases (id, question_id, input_data, expected_output, is_hidden, is_boundary, order_index, weight)
           VALUES (?, ?, ?, ?, 1, 1, 1, 1)`,
          [crypto.randomUUID(), qId, b.hiddenInput ?? '', b.hiddenOutput]
        );
      }

      const cats = ['clue', 'concept', 'approach', 'guidance'] as const;
      for (let i = 0; i < Math.min(4, b.hints.length); i++) {
        await tx.execute(
          `INSERT INTO hints (id, question_id, hint_order, category, content) VALUES (?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), qId, i + 1, cats[i], b.hints[i]]
        );
      }

      if (b.referenceSolution?.trim()) {
        await tx.execute(
          `INSERT INTO reference_solutions (id, question_id, label, language_std, code, time_complexity, space_complexity, explanation, verification_status, is_primary)
           VALUES (?, ?, 'Optimal', 'cpp17', ?, ?, ?, 'Admin-authored reference solution.', 'pending_verification', 1)`,
          [crypto.randomUUID(), qId, b.referenceSolution, b.expectedTimeComplexity, b.expectedSpaceComplexity]
        );
      }
    });

    await logAudit(req.user!.id, 'CREATE_QUESTION', 'question', qId, { code: b.code });
    res.status(201).json({ id: qId, slug });
  }
);

router.patch('/questions/:id', async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const b = req.body as Record<string, unknown>;
  const fields: string[] = [];
  const params: (string | number | boolean | null)[] = [];

  if (typeof b.title === 'string') { fields.push('title = ?'); params.push(b.title); }
  if (typeof b.statement === 'string') { fields.push('statement = ?'); params.push(b.statement); }
  if (typeof b.difficultyLevel === 'number') {
    const lv = Math.max(1, Math.min(8, Math.round(b.difficultyLevel)));
    fields.push('difficulty_level = ?');
    params.push(lv);
    fields.push('difficulty_band = ?');
    params.push(lv <= 3 ? 'easy' : lv <= 6 ? 'medium' : 'hard');
  }
  if (typeof b.isPublished === 'boolean') { fields.push('is_published = ?'); params.push(b.isPublished ? 1 : 0); }
  if (typeof b.isArchived === 'boolean') { fields.push('is_archived = ?'); params.push(b.isArchived ? 1 : 0); }
  if (typeof b.topicId === 'string') { fields.push('topic_id = ?'); params.push(b.topicId); }

  if (fields.length > 0) {
    fields.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(req.params.id);
    await db.execute(`UPDATE questions SET ${fields.join(', ')} WHERE id = ?`, params);
  }
  await logAudit(req.user!.id, 'UPDATE_QUESTION', 'question', req.params.id);
  res.json({ ok: true });
});

router.delete('/questions/:id', async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const permanent = req.query.permanent === 'true';
  if (permanent) {
    await db.execute(`DELETE FROM questions WHERE id = ?`, [req.params.id]);
  } else {
    await db.execute(`UPDATE questions SET is_archived = 1, is_published = 0 WHERE id = ?`, [req.params.id]);
  }
  await logAudit(req.user!.id, permanent ? 'DELETE_QUESTION' : 'ARCHIVE_QUESTION', 'question', req.params.id);
  res.json({ ok: true });
});

router.post(
  '/questions/:id/test-cases',
  validateBody(
    z.object({
      inputData: z.string(),
      expectedOutput: z.string(),
      explanation: z.string().optional(),
      isHidden: z.boolean().default(true),
      isBoundary: z.boolean().default(false),
    })
  ),
  async (req: AuthenticatedRequest, res) => {
    const db = await getDb();
    const b = req.body as {
      inputData: string;
      expectedOutput: string;
      explanation?: string;
      isHidden: boolean;
      isBoundary: boolean;
    };
    const countRow = await db.queryOne<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM test_cases WHERE question_id = ?`,
      [req.params.id]
    );
    const id = crypto.randomUUID();
    await db.execute(
      `INSERT INTO test_cases (id, question_id, input_data, expected_output, explanation, is_hidden, is_boundary, order_index, weight)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        id, req.params.id, b.inputData, b.expectedOutput, b.explanation ?? null,
        b.isHidden ? 1 : 0, b.isBoundary ? 1 : 0, Number(countRow?.cnt || 0),
      ]
    );
    res.status(201).json({ id });
  }
);

router.post(
  '/questions/:id/external-refs',
  validateBody(
    z.object({
      platform: z.string().min(2).max(60),
      externalId: z.string().min(1).max(80),
      title: z.string().min(2).max(160),
      difficultyLabel: z.string().min(1).max(40),
      sectionLabel: z.string().default(''),
      url: z.string().url(),
      conceptTags: z.array(z.string()).default([]),
    })
  ),
  async (req, res) => {
    const db = await getDb();
    const b = req.body as {
      platform: string;
      externalId: string;
      title: string;
      difficultyLabel: string;
      sectionLabel: string;
      url: string;
      conceptTags: string[];
    };
    const id = crypto.randomUUID();
    await db.execute(
      `INSERT INTO external_problem_refs (id, question_id, platform, external_id, title, difficulty_label, section_label, url, concept_tags_json, attribution_note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, req.params.id, b.platform, b.externalId, b.title, b.difficultyLabel, b.sectionLabel, b.url,
        JSON.stringify(b.conceptTags),
        `External reference metadata only — not affiliated with ${b.platform}. All rights belong to the original platform.`,
      ]
    );
    res.status(201).json({ id });
  }
);

router.post(
  '/questions/import',
  validateBody(
    z.object({
      format: z.enum(['json', 'csv']),
      payload: z.string().min(2).max(2_000_000),
    })
  ),
  async (req: AuthenticatedRequest, res) => {
    const { format, payload } = req.body as { format: 'json' | 'csv'; payload: string };
    let items: unknown[] = [];
    try {
      items = format === 'json' ? (JSON.parse(payload) as unknown[]) : parseCsvToQuestions(payload);
      if (!Array.isArray(items)) {
        res.status(400).json({ error: 'JSON import payload must be an array of question objects.' });
        return;
      }
    } catch {
      res.status(400).json({ error: `Invalid ${format.toUpperCase()} payload.` });
      return;
    }
    const db = await getDb();
    const result = await bulkImportQuestions(db, items, req.user!.id);
    await logAudit(req.user!.id, 'BULK_IMPORT_QUESTIONS', 'question', null, {
      format,
      imported: result.imported,
      duplicates: result.skippedDuplicates.length,
    });
    res.json(result);
  }
);

router.post('/solutions/:id/verify', async (req: AuthenticatedRequest, res) => {
  try {
    const db = await getDb();
    const result = await verifyReferenceSolution(db, req.params.id, req.user!.id);
    await logAudit(req.user!.id, 'VERIFY_SOLUTION', 'reference_solution', req.params.id, {
      status: result.status,
    });
    res.json({ verification: result });
  } catch (err: unknown) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Verification failed.' });
  }
});

router.get('/verifications', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    reference_solution_id: string;
    question_id: string;
    question_code: string;
    question_title: string;
    status: string;
    compile_ok: number | boolean;
    sample_passed: number;
    sample_total: number;
    hidden_passed: number;
    hidden_total: number;
    overflow_check_ok: number | boolean;
    max_time_ms: number;
    provider_used: string;
    auditor_report_json: string;
    created_at: string;
  }>(
    `SELECT sv.*, q.code AS question_code, q.title AS question_title
     FROM solution_verifications sv
     JOIN questions q ON q.id = sv.question_id
     ORDER BY sv.created_at DESC LIMIT 50`
  );
  res.json({
    verifications: rows.map((r) => ({
      id: r.id,
      referenceSolutionId: r.reference_solution_id,
      questionId: r.question_id,
      questionCode: r.question_code,
      questionTitle: r.question_title,
      status: r.status,
      compileOk: Boolean(r.compile_ok),
      samplePassed: Number(r.sample_passed),
      sampleTotal: Number(r.sample_total),
      hiddenPassed: Number(r.hidden_passed),
      hiddenTotal: Number(r.hidden_total),
      overflowCheckOk: Boolean(r.overflow_check_ok),
      maxTimeMs: Number(r.max_time_ms),
      providerUsed: r.provider_used,
      auditorReport: safeJsonParse(r.auditor_report_json, {}),
      createdAt: String(r.created_at),
    })),
  });
});

// Curriculum Management (Add / Modify / Reorder topics)
router.post(
  '/topics',
  validateBody(
    z.object({
      stageId: z.string().min(1),
      title: z.string().min(2).max(120),
      summary: z.string().min(5).max(500),
      orderIndex: z.number().int().min(0).default(100),
      minPracticeRequired: z.number().int().min(1).max(30).default(3),
      masteryAccuracyThreshold: z.number().int().min(50).max(100).default(80),
      lessonMarkdown: z.string().default(''),
    })
  ),
  async (req: AuthenticatedRequest, res) => {
    const db = await getDb();
    const b = req.body as {
      stageId: string;
      title: string;
      summary: string;
      orderIndex: number;
      minPracticeRequired: number;
      masteryAccuracyThreshold: number;
      lessonMarkdown: string;
    };
    const id = crypto.randomUUID();
    const slug = slugify(b.title);
    await db.execute(
      `INSERT INTO topics (id, stage_id, slug, title, summary, lesson_markdown, min_practice_required, mastery_accuracy_threshold, order_index, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [id, b.stageId, slug, b.title, b.summary, b.lessonMarkdown, b.minPracticeRequired, b.masteryAccuracyThreshold, b.orderIndex]
    );
    await logAudit(req.user!.id, 'CREATE_TOPIC', 'topic', id, { title: b.title });
    res.status(201).json({ id, slug });
  }
);

router.patch('/topics/:id', async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const b = req.body as Record<string, unknown>;
  const fields: string[] = [];
  const params: (string | number | boolean | null)[] = [];
  if (typeof b.title === 'string') { fields.push('title = ?'); params.push(b.title); }
  if (typeof b.summary === 'string') { fields.push('summary = ?'); params.push(b.summary); }
  if (typeof b.orderIndex === 'number') { fields.push('order_index = ?'); params.push(b.orderIndex); }
  if (typeof b.minPracticeRequired === 'number') {
    fields.push('min_practice_required = ?');
    params.push(b.minPracticeRequired);
  }
  if (typeof b.masteryAccuracyThreshold === 'number') {
    fields.push('mastery_accuracy_threshold = ?');
    params.push(b.masteryAccuracyThreshold);
  }
  if (typeof b.lessonMarkdown === 'string') { fields.push('lesson_markdown = ?'); params.push(b.lessonMarkdown); }
  if (fields.length > 0) {
    params.push(req.params.id);
    await db.execute(`UPDATE topics SET ${fields.join(', ')} WHERE id = ?`, params);
  }
  await logAudit(req.user!.id, 'UPDATE_TOPIC', 'topic', req.params.id);
  res.json({ ok: true });
});

export default router;
