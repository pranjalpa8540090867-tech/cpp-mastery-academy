import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { evaluateTestSuite, getRunnerSummary, runCustomCode } from '../services/cppRunner.js';
import { parseCompilerDiagnostics, explainWrongAnswer } from '../services/compilerDiagnostics.js';
import {
  checkAndAwardAchievements,
  recomputeTopicMastery,
  recordDailyActivity,
  scheduleRevision,
} from '../services/masteryService.js';
import type { SubmissionDTO, SubmissionStatus } from '../../shared/types.js';

const router = Router();
const runLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 25,
  keyPrefix: 'judge',
  message: 'Code execution rate limit reached. Please wait a few seconds before running again.',
});

const runSchema = z.object({
  code: z.string().min(1).max(65536),
  stdin: z.string().max(131072).default(''),
  languageStd: z.enum(['cpp14', 'cpp17', 'cpp20']).default('cpp17'),
});

const submitSchema = z.object({
  questionId: z.string().min(1),
  code: z.string().min(1).max(65536),
  languageStd: z.enum(['cpp14', 'cpp17', 'cpp20']).default('cpp17'),
  timeSpentSec: z.number().int().min(0).max(86400).default(0),
  hintsUsed: z.number().int().min(0).max(10).default(0),
});

router.get('/status', async (_req, res) => {
  const summary = await getRunnerSummary();
  res.json(summary);
});

router.post('/run', requireAuth, runLimiter, validateBody(runSchema), async (req, res) => {
  const { code, stdin, languageStd } = req.body as z.infer<typeof runSchema>;
  const result = await runCustomCode(code, stdin, languageStd);
  res.json(result);
});

router.post(
  '/submit',
  requireAuth,
  runLimiter,
  validateBody(submitSchema),
  async (req: AuthenticatedRequest, res) => {
    const { questionId, code, languageStd, timeSpentSec, hintsUsed } = req.body as z.infer<
      typeof submitSchema
    >;
    const userId = req.user!.id;
    const db = await getDb();

    const question = await db.queryOne<{
      id: string;
      code: string;
      title: string;
      topic_id: string;
      difficulty_level: number;
    }>(`SELECT id, code, title, topic_id, difficulty_level FROM questions WHERE id = ?`, [questionId]);

    if (!question) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }

    const testCases = await db.query<{
      input_data: string;
      expected_output: string;
      is_hidden: number | boolean;
      is_boundary: number | boolean;
    }>(`SELECT input_data, expected_output, is_hidden, is_boundary FROM test_cases WHERE question_id = ? ORDER BY order_index ASC`, [
      questionId,
    ]);

    if (testCases.length === 0) {
      res.status(400).json({ error: 'This question does not have test cases configured yet.' });
      return;
    }

    const suite = await evaluateTestSuite(
      code,
      testCases.map((t) => ({
        inputData: t.input_data,
        expectedOutput: t.expected_output,
        isHidden: Boolean(t.is_hidden),
        isBoundary: Boolean(t.is_boundary),
      })),
      languageStd,
      { revealHiddenDetails: false }
    );

    const submissionId = crypto.randomUUID();
    const nowIso = new Date().toISOString();
    const failedTest = suite.results.find((r) => !r.passed) ?? null;
    const wrongAnswerTip =
      failedTest &&
      failedTest.status === 'wrong_answer' &&
      !failedTest.isHidden &&
      failedTest.expectedPreview !== undefined &&
      failedTest.actualPreview !== undefined
        ? explainWrongAnswer(failedTest.expectedPreview, failedTest.actualPreview)
        : failedTest && failedTest.status === 'wrong_answer' && failedTest.isHidden
        ? 'Your code passed the basic case(s) but failed a hidden edge case! Think about 0, 1, negative values, duplicates, large 10^9+ overflow (use long long), or boundary loops.'
        : null;

    await db.execute(
      `INSERT INTO user_submissions (
        id, user_id, question_id, code, language_std, status, passed_count, total_count,
        execution_time_ms, memory_kb, compile_output, failed_test_json, is_submit,
        time_spent_sec, hints_used, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      [
        submissionId,
        userId,
        questionId,
        code,
        languageStd,
        suite.overallStatus,
        suite.passedCount,
        suite.totalCount,
        suite.maxTimeMs,
        suite.maxMemoryKb,
        suite.compileOutput.slice(0, 4000),
        failedTest ? JSON.stringify(failedTest) : null,
        timeSpentSec,
        hintsUsed,
        nowIso,
      ]
    );

    const prevProg = await db.queryOne<{
      status: string;
      attempts_count: number;
      best_time_ms: number | null;
      hints_used_count: number;
      first_solved_at: string | null;
      total_time_sec: number;
    }>(`SELECT * FROM user_progress WHERE user_id = ? AND question_id = ?`, [userId, questionId]);

    const wasSolved = prevProg?.status === 'solved';
    const isNowAccepted = suite.overallStatus === 'accepted';
    const nextStatus = wasSolved || isNowAccepted ? 'solved' : 'attempted';
    const nextAttempts = Number(prevProg?.attempts_count || 0) + 1;
    const nextHints = Math.max(Number(prevProg?.hints_used_count || 0), hintsUsed);
    const nextBestTime = isNowAccepted
      ? prevProg?.best_time_ms !== null && prevProg?.best_time_ms !== undefined
        ? Math.min(Number(prevProg.best_time_ms), suite.maxTimeMs)
        : suite.maxTimeMs
      : prevProg?.best_time_ms ?? null;
    const masteryScore = isNowAccepted
      ? Math.max(50, 100 - nextHints * 10 - Math.max(0, nextAttempts - 1) * 5)
      : Math.round((suite.passedCount / Math.max(1, suite.totalCount)) * 45);

    await db.execute(
      `INSERT INTO user_progress (
        user_id, question_id, status, attempts_count, best_time_ms, hints_used_count,
        first_solved_at, last_attempted_at, last_code, total_time_sec, mastery_score
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (user_id, question_id) DO UPDATE SET
        status = excluded.status,
        attempts_count = excluded.attempts_count,
        best_time_ms = excluded.best_time_ms,
        hints_used_count = excluded.hints_used_count,
        first_solved_at = COALESCE(user_progress.first_solved_at, excluded.first_solved_at),
        last_attempted_at = excluded.last_attempted_at,
        last_code = excluded.last_code,
        total_time_sec = excluded.total_time_sec,
        mastery_score = MAX(user_progress.mastery_score, excluded.mastery_score)`,
      [
        userId,
        questionId,
        nextStatus,
        nextAttempts,
        nextBestTime,
        nextHints,
        isNowAccepted ? nowIso : null,
        nowIso,
        code,
        Number(prevProg?.total_time_sec || 0) + timeSpentSec,
        masteryScore,
      ]
    );

    let xpAwarded = 0;
    if (isNowAccepted && !wasSolved) {
      xpAwarded = 20 + Number(question.difficulty_level) * 10;
      await db.execute(`UPDATE user_profiles SET total_xp = total_xp + ? WHERE user_id = ?`, [
        xpAwarded,
        userId,
      ]);
      await scheduleRevision(db, userId, questionId, 'manual', nextHints === 0 ? 5 : nextHints <= 2 ? 4 : 3);
    } else if (!isNowAccepted) {
      await scheduleRevision(db, userId, questionId, 'wrong_answer', 1);
      // Auto-log mistake note in My Coding Notebook (avoid flooding duplicate identical mistake notes)
      const recentNote = await db.queryOne<{ id: string }>(
        `SELECT id FROM notes WHERE user_id = ? AND question_id = ? AND note_type = 'mistake'`,
        [userId, questionId]
      );
      const summary =
        suite.overallStatus === 'compile_error'
          ? `Compilation error on ${question.code}: ${(suite.compileOutput || '').slice(0, 220)}`
          : `${suite.overallStatus.replace(/_/g, ' ')} (${suite.passedCount}/${suite.totalCount} tests passed). Revisit edge cases and trace failed input.`;
      if (!recentNote) {
        await db.execute(
          `INSERT INTO notes (id, user_id, question_id, topic_id, note_type, title, content, code_snippet, tags_json, is_pinned, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'mistake', ?, ?, ?, ?, 0, ?, ?)`,
          [
            crypto.randomUUID(),
            userId,
            questionId,
            question.topic_id,
            `Mistake Log: ${question.title}`,
            summary,
            code.slice(0, 2500),
            JSON.stringify(['auto-logged', suite.overallStatus]),
            nowIso,
            nowIso,
          ]
        );
      } else {
        await db.execute(
          `UPDATE notes SET content = ?, code_snippet = ?, updated_at = ? WHERE id = ?`,
          [summary, code.slice(0, 2500), nowIso, recentNote.id]
        );
      }
    }

    await recordDailyActivity(db, userId, {
      solved: isNowAccepted && !wasSolved ? 1 : 0,
      submissions: 1,
      minutes: Math.max(1, Math.round(timeSpentSec / 60)),
    });

    const masteryDelta = await recomputeTopicMastery(db, userId, question.topic_id);
    const newAchievements = await checkAndAwardAchievements(db, userId);

    res.json({
      submissionId,
      status: suite.overallStatus,
      passedCount: suite.passedCount,
      totalCount: suite.totalCount,
      executionTimeMs: suite.maxTimeMs,
      memoryKb: suite.maxMemoryKb,
      compileOutput: suite.compileOutput,
      friendlyDiagnostics: parseCompilerDiagnostics(suite.compileOutput, code),
      testResults: suite.results,
      providerUsed: suite.providerUsed,
      xpAwarded,
      wrongAnswerTip,
      newlyMasteredTopic: masteryDelta.newlyMasteredTopic,
      newlyUnlockedTopics: masteryDelta.newlyUnlockedTopics,
      newAchievements,
    });
  }
);

router.get('/submissions', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const questionId = req.query.questionId as string | undefined;
  const rows = await db.query<{
    id: string;
    question_id: string;
    question_code: string;
    question_title: string;
    code: string;
    language_std: 'cpp14' | 'cpp17' | 'cpp20';
    status: SubmissionStatus;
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
    questionId
      ? `SELECT s.*, q.code AS question_code, q.title AS question_title
         FROM user_submissions s JOIN questions q ON q.id = s.question_id
         WHERE s.user_id = ? AND s.question_id = ?
         ORDER BY s.created_at DESC LIMIT 30`
      : `SELECT s.*, q.code AS question_code, q.title AS question_title
         FROM user_submissions s JOIN questions q ON q.id = s.question_id
         WHERE s.user_id = ?
         ORDER BY s.created_at DESC LIMIT 50`,
    questionId ? [req.user!.id, questionId] : [req.user!.id]
  );

  const submissions: SubmissionDTO[] = rows.map((r) => ({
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
  }));

  res.json({ submissions });
});

export default router;
