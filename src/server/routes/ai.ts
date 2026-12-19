import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { safeJsonParse } from '../db/adapter.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { generateTutorResponse, getActiveAiProviderLabel } from '../services/aiService.js';
import type { ApproachDetail, TutorMode } from '../../shared/types.js';

const router = Router();
const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  keyPrefix: 'ai',
  message: 'AI tutor rate limit reached. Please pause briefly and try coding your next thought!',
});

const assistSchema = z.object({
  mode: z.enum(['understand', 'logic', 'pseudocode', 'hint', 'debug', 'explain', 'optimize', 'practice']),
  questionId: z.string().optional(),
  userCode: z.string().max(65536).optional(),
  compileOutput: z.string().max(10000).optional(),
  userMessage: z.string().max(2000).optional(),
  hintLevel: z.number().int().min(1).max(4).optional(),
});

router.get('/status', (_req, res) => {
  const provider = getActiveAiProviderLabel();
  res.json({
    provider,
    isLocalFallback: provider === 'local-guided',
  });
});

router.post(
  '/assist',
  requireAuth,
  aiLimiter,
  validateBody(assistSchema),
  async (req: AuthenticatedRequest, res) => {
    const body = req.body as z.infer<typeof assistSchema>;
    const userId = req.user!.id;
    const db = await getDb();

    let questionTitle: string | undefined;
    let questionStatement: string | undefined;
    let constraints: string | undefined;
    let topicTitle: string | undefined;
    let expectedTimeComplexity: string | undefined;
    let expectedSpaceComplexity: string | undefined;
    let hints: { hintOrder: number; category: string; content: string }[] = [];
    let editorialIntuition: string | undefined;
    let editorialPseudocode: string | undefined;
    let bruteForceSummary: string | undefined;
    let optimalSummary: string | undefined;

    if (body.questionId) {
      const q = await db.queryOne<{
        id: string;
        title: string;
        statement: string;
        constraints_text: string;
        expected_time_complexity: string;
        expected_space_complexity: string;
        topic_title: string;
      }>(
        `SELECT q.id, q.title, q.statement, q.constraints_text, q.expected_time_complexity,
                q.expected_space_complexity, t.title AS topic_title
         FROM questions q JOIN topics t ON t.id = q.topic_id
         WHERE q.id = ? OR q.slug = ?`,
        [body.questionId, body.questionId]
      );
      if (q) {
        questionTitle = q.title;
        questionStatement = q.statement;
        constraints = q.constraints_text;
        topicTitle = q.topic_title;
        expectedTimeComplexity = q.expected_time_complexity;
        expectedSpaceComplexity = q.expected_space_complexity;

        const hintRows = await db.query<{ hint_order: number; category: string; content: string }>(
          `SELECT hint_order, category, content FROM hints WHERE question_id = ? ORDER BY hint_order ASC`,
          [q.id]
        );
        hints = hintRows.map((h) => ({
          hintOrder: Number(h.hint_order),
          category: h.category,
          content: h.content,
        }));

        const ed = await db.queryOne<{
          intuition: string;
          pseudocode: string;
          brute_force_json: string | null;
          optimal_json: string;
        }>(`SELECT intuition, pseudocode, brute_force_json, optimal_json FROM editorials WHERE question_id = ?`, [
          q.id,
        ]);
        if (ed) {
          editorialIntuition = ed.intuition;
          editorialPseudocode = ed.pseudocode;
          const bf = safeJsonParse<ApproachDetail | null>(ed.brute_force_json, null);
          const opt = safeJsonParse<ApproachDetail | null>(ed.optimal_json, null);
          bruteForceSummary = bf ? `${bf.title} (${bf.timeComplexity} / ${bf.spaceComplexity}): ${bf.summary}` : undefined;
          optimalSummary = opt ? `${opt.title} (${opt.timeComplexity} / ${opt.spaceComplexity}): ${opt.summary}` : undefined;
        }
      }
    }

    const weakRows = await db.query<{ title: string }>(
      `SELECT t.title FROM topic_mastery tm JOIN topics t ON t.id = tm.topic_id
       WHERE tm.user_id = ? AND tm.weak_score > 20
       ORDER BY tm.weak_score DESC LIMIT 4`,
      [userId]
    );

    const result = await generateTutorResponse({
      mode: body.mode as TutorMode,
      questionTitle,
      questionStatement,
      constraints,
      topicTitle,
      expectedTimeComplexity,
      expectedSpaceComplexity,
      hints,
      editorialIntuition,
      editorialPseudocode,
      bruteForceSummary,
      optimalSummary,
      userCode: body.userCode,
      compileOutput: body.compileOutput,
      userMessage: body.userMessage,
      requestedHintLevel: body.hintLevel,
      weakTopics: weakRows.map((w) => w.title),
    });

    const interactionId = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await db.execute(
      `INSERT INTO ai_interactions (id, user_id, question_id, mode, prompt_summary, response_text, hint_level, provider_used, tokens_estimated, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        interactionId,
        userId,
        body.questionId ?? null,
        body.mode,
        (body.userMessage || `${body.mode} request`).slice(0, 300),
        result.text,
        body.mode === 'hint' ? body.hintLevel || 1 : null,
        result.providerUsed,
        Math.round((result.text.length + (body.userCode?.length || 0)) / 4),
        createdAt,
      ]
    );

    if (body.mode === 'hint' && body.questionId) {
      const level = body.hintLevel || 1;
      await db.execute(
        `INSERT INTO user_progress (user_id, question_id, status, hints_used_count, last_attempted_at)
         VALUES (?, ?, 'not_started', ?, ?)
         ON CONFLICT (user_id, question_id) DO UPDATE SET hints_used_count = MAX(user_progress.hints_used_count, ?)`,
        [userId, body.questionId, level, createdAt, level]
      );
    }

    res.json({
      id: interactionId,
      mode: body.mode,
      response: result.text,
      hintLevel: body.mode === 'hint' ? body.hintLevel || 1 : null,
      providerUsed: result.providerUsed,
      isLocalFallback: result.isLocalFallback,
      disclaimer: result.isLocalFallback
        ? 'Powered by Built-in Guided Tutor Engine (Local Mode). Set GEMINI_API_KEY, OPENAI_API_KEY, or OLLAMA_URL on the server for generative AI responses.'
        : undefined,
      createdAt,
    });
  }
);

router.get('/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const questionId = req.query.questionId as string | undefined;
  const rows = await db.query<{
    id: string;
    question_id: string | null;
    mode: TutorMode;
    prompt_summary: string;
    response_text: string;
    hint_level: number | null;
    provider_used: string;
    created_at: string;
  }>(
    questionId
      ? `SELECT * FROM ai_interactions WHERE user_id = ? AND question_id = ? ORDER BY created_at DESC LIMIT 30`
      : `SELECT * FROM ai_interactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 40`,
    questionId ? [req.user!.id, questionId] : [req.user!.id]
  );

  res.json({
    interactions: rows.map((r) => ({
      id: r.id,
      questionId: r.question_id,
      mode: r.mode,
      promptSummary: r.prompt_summary,
      response: r.response_text,
      hintLevel: r.hint_level !== null ? Number(r.hint_level) : null,
      providerUsed: r.provider_used,
      isLocalFallback: r.provider_used === 'local-guided',
      createdAt: String(r.created_at),
    })),
  });
});

export default router;
