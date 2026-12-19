import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { evaluateTestSuite } from '../services/cppRunner.js';
import { parseCompilerDiagnostics } from '../services/compilerDiagnostics.js';
import { SEED_FILL_BLANKS } from '../seeds/fillBlanks.js';
import type { FillBlankChallengeDTO, FillBlankSubmitResult } from '../../shared/types.js';

const router = Router();
const fbLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 25, keyPrefix: 'fill-blank' });

// GFG-Style Tutorial Read Progress
router.get('/tutorials/progress', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const rows = await db.query<{ topic_slug: string; completed_at: string }>(
    `SELECT topic_slug, completed_at FROM tutorial_reads WHERE user_id = ?`,
    [req.user!.id]
  );
  res.json({ completedSlugs: rows.map((r) => r.topic_slug) });
});

router.post('/tutorials/:slug/toggle', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;
  const slug = req.params.slug;
  const existing = await db.queryOne<{ topic_slug: string }>(
    `SELECT topic_slug FROM tutorial_reads WHERE user_id = ? AND topic_slug = ?`,
    [userId, slug]
  );
  if (existing) {
    await db.execute(`DELETE FROM tutorial_reads WHERE user_id = ? AND topic_slug = ?`, [userId, slug]);
    res.json({ completed: false });
  } else {
    await db.execute(
      `INSERT INTO tutorial_reads (user_id, topic_slug, completed_at) VALUES (?, ?, ?)`,
      [userId, slug, new Date().toISOString()]
    );
    res.json({ completed: true });
  }
});

// Fill-in-the-Missing-Code Coding Tests
router.get('/fill-blanks', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const attempts = await db.query<{
    challenge_code: string;
    solved: number | boolean;
    attempts_count: number;
  }>(`SELECT challenge_code, solved, attempts_count FROM fill_blank_attempts WHERE user_id = ?`, [
    req.user!.id,
  ]);
  const map = new Map(attempts.map((a) => [a.challenge_code, a]));

  const topicRows = await db.query<{ slug: string; title: string }>(`SELECT slug, title FROM topics`);
  const topicMap = new Map(topicRows.map((t) => [t.slug, t.title]));

  const challenges: FillBlankChallengeDTO[] = SEED_FILL_BLANKS.map((c) => {
    const a = map.get(c.code);
    return {
      id: c.code,
      code: c.code,
      title: c.title,
      topicSlug: c.topicSlug,
      topicTitle: topicMap.get(c.topicSlug) || c.topicSlug,
      stageNumber: c.stageNumber,
      difficultyBand: c.difficultyBand,
      difficultyLevel: c.difficultyLevel,
      statement: c.statement,
      inputFormat: c.inputFormat,
      outputFormat: c.outputFormat,
      sampleInput: c.sampleInput,
      sampleOutput: c.sampleOutput,
      templateCode: c.templateCode,
      blanks: c.blanks,
      conceptNote: c.conceptNote,
      solved: Boolean(a?.solved),
      attemptsCount: Number(a?.attempts_count || 0),
    };
  });
  res.json({ challenges });
});

router.post(
  '/fill-blanks/:code/submit',
  requireAuth,
  fbLimiter,
  validateBody(z.object({ answers: z.record(z.string(), z.string().max(400)) })),
  async (req: AuthenticatedRequest, res) => {
    const challenge = SEED_FILL_BLANKS.find((c) => c.code === req.params.code);
    if (!challenge) {
      res.status(404).json({ error: 'Fill-in-the-blank challenge not found.' });
      return;
    }

    const { answers } = req.body as { answers: Record<string, string> };
    let stitched = challenge.templateCode;
    for (const slot of challenge.blanks) {
      const val = (answers[slot.id] ?? '').trim();
      stitched = stitched.split(`___${slot.id}___`).join(val);
    }

    const tests = [
      { inputData: challenge.sampleInput, expectedOutput: challenge.sampleOutput, isHidden: false, isBoundary: false },
      ...challenge.hiddenTests.map((h) => ({
        inputData: h.input,
        expectedOutput: h.output,
        isHidden: true,
        isBoundary: true,
      })),
    ];

    const suite = await evaluateTestSuite(stitched, tests, 'cpp17', { revealHiddenDetails: false });
    const passed = suite.overallStatus === 'accepted' && suite.passedCount === suite.totalCount;

    const db = await getDb();
    const prev = await db.queryOne<{ solved: number | boolean; attempts_count: number }>(
      `SELECT solved, attempts_count FROM fill_blank_attempts WHERE user_id = ? AND challenge_code = ?`,
      [req.user!.id, challenge.code]
    );
    const wasSolved = Boolean(prev?.solved);
    const xpAwarded = passed && !wasSolved ? 15 + challenge.difficultyLevel * 5 : 0;

    await db.execute(
      `INSERT INTO fill_blank_attempts (user_id, challenge_code, solved, attempts_count, last_answers_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, challenge_code) DO UPDATE SET
         solved = MAX(fill_blank_attempts.solved, excluded.solved),
         attempts_count = excluded.attempts_count,
         last_answers_json = excluded.last_answers_json,
         updated_at = excluded.updated_at`,
      [
        req.user!.id,
        challenge.code,
        passed || wasSolved ? 1 : 0,
        Number(prev?.attempts_count || 0) + 1,
        JSON.stringify(answers),
        new Date().toISOString(),
      ]
    );
    if (xpAwarded > 0) {
      await db.execute(`UPDATE user_profiles SET total_xp = total_xp + ? WHERE user_id = ?`, [
        xpAwarded,
        req.user!.id,
      ]);
    }

    const result: FillBlankSubmitResult = {
      passed,
      status: suite.overallStatus,
      passedCount: suite.passedCount,
      totalCount: suite.totalCount,
      executionTimeMs: suite.maxTimeMs,
      stitchedCode: stitched,
      compileOutput: suite.compileOutput,
      friendlyDiagnostics: parseCompilerDiagnostics(suite.compileOutput, stitched),
      testResults: suite.results,
      xpAwarded,
    };
    res.json(result);
  }
);

router.get('/fill-blanks/:code/reveal', requireAuth, (req, res) => {
  const challenge = SEED_FILL_BLANKS.find((c) => c.code === req.params.code);
  if (!challenge) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({ answers: challenge.referenceAnswers });
});

export default router;
