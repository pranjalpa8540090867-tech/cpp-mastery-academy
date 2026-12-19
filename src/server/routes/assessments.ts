import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { safeJsonParse } from '../db/adapter.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  checkAndAwardAchievements,
  recomputeTopicMastery,
  scheduleRevision,
} from '../services/masteryService.js';
import type { AssessmentDTO, AssessmentItem } from '../../shared/types.js';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;

  const rows = await db.query<{
    id: string;
    slug: string;
    title: string;
    description: string;
    assessment_type: AssessmentDTO['assessmentType'];
    stage_id: string | null;
    topic_id: string | null;
    time_limit_min: number;
    pass_score_pct: number;
    items_json: string;
    best_score: number | null;
    attempt_count: number;
    passed_any: number;
  }>(
    `SELECT a.*,
            (SELECT MAX(score_pct) FROM assessment_attempts aa WHERE aa.assessment_id = a.id AND aa.user_id = ?) AS best_score,
            (SELECT COUNT(*) FROM assessment_attempts aa WHERE aa.assessment_id = a.id AND aa.user_id = ?) AS attempt_count,
            (SELECT COUNT(*) FROM assessment_attempts aa WHERE aa.assessment_id = a.id AND aa.user_id = ? AND aa.passed = 1) AS passed_any
     FROM assessments a
     WHERE a.is_published = 1
     ORDER BY a.assessment_type ASC, a.title ASC`,
    [userId, userId, userId]
  );

  res.json({
    assessments: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      description: r.description,
      assessmentType: r.assessment_type,
      stageId: r.stage_id,
      topicId: r.topic_id,
      timeLimitMin: Number(r.time_limit_min),
      passScorePct: Number(r.pass_score_pct),
      itemCount: safeJsonParse<AssessmentItem[]>(r.items_json, []).length,
      bestScorePct: r.best_score !== null && r.best_score !== undefined ? Number(r.best_score) : null,
      attemptCount: Number(r.attempt_count || 0),
      passed: Number(r.passed_any || 0) > 0,
    })),
  });
});

router.get('/:slug', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const row = await db.queryOne<{
    id: string;
    slug: string;
    title: string;
    description: string;
    assessment_type: AssessmentDTO['assessmentType'];
    stage_id: string | null;
    topic_id: string | null;
    time_limit_min: number;
    pass_score_pct: number;
    items_json: string;
  }>(`SELECT * FROM assessments WHERE slug = ? AND is_published = 1`, [req.params.slug]);

  if (!row) {
    res.status(404).json({ error: 'Assessment not found.' });
    return;
  }

  const items = safeJsonParse<AssessmentItem[]>(row.items_json, []);
  const sanitized = items.map((it) => ({
    id: it.id,
    kind: it.kind,
    questionId: it.questionId,
    questionCode: it.questionCode,
    questionTitle: it.questionTitle,
    prompt: it.prompt,
    options: it.options,
    conceptTag: it.conceptTag,
    points: it.points,
    // Strip correctOptionIndex & explanation until submitted!
  }));

  res.json({
    assessment: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      assessmentType: row.assessment_type,
      stageId: row.stage_id,
      topicId: row.topic_id,
      timeLimitMin: Number(row.time_limit_min),
      passScorePct: Number(row.pass_score_pct),
      items: sanitized,
    },
  });
});

router.post(
  '/:slug/submit',
  requireAuth,
  validateBody(
    z.object({
      answers: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])),
      timeTakenSec: z.number().int().min(0).max(14400).default(0),
    })
  ),
  async (req: AuthenticatedRequest, res) => {
    const { answers, timeTakenSec } = req.body as {
      answers: Record<string, number | string | boolean>;
      timeTakenSec: number;
    };
    const db = await getDb();
    const userId = req.user!.id;

    const a = await db.queryOne<{
      id: string;
      title: string;
      topic_id: string | null;
      pass_score_pct: number;
      items_json: string;
    }>(`SELECT * FROM assessments WHERE slug = ?`, [req.params.slug]);

    if (!a) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }

    const items = safeJsonParse<AssessmentItem[]>(a.items_json, []);
    let earnedPoints = 0;
    let totalPoints = 0;
    let correctCount = 0;
    const weakConcepts = new Set<string>();
    const breakdown: {
      id: string;
      kind: 'mcq' | 'coding';
      prompt: string;
      correct: boolean;
      conceptTag: string;
      explanation: string;
      correctOptionIndex?: number;
      userAnswer?: number | string | boolean;
    }[] = [];

    for (const item of items) {
      totalPoints += item.points || 1;
      let isCorrect = false;
      if (item.kind === 'mcq') {
        isCorrect = Number(answers[item.id]) === Number(item.correctOptionIndex);
      } else if (item.kind === 'coding' && item.questionId) {
        // Verify whether the user has ACTUALLY solved the linked coding question!
        const prog = await db.queryOne<{ status: string }>(
          `SELECT status FROM user_progress WHERE user_id = ? AND question_id = ?`,
          [userId, item.questionId]
        );
        isCorrect = prog?.status === 'solved';
        if (!isCorrect) {
          await scheduleRevision(db, userId, item.questionId, 'assessment_miss', 1);
        }
      }

      if (isCorrect) {
        earnedPoints += item.points || 1;
        correctCount++;
      } else {
        weakConcepts.add(item.conceptTag);
      }

      breakdown.push({
        id: item.id,
        kind: item.kind,
        prompt: item.prompt,
        correct: isCorrect,
        conceptTag: item.conceptTag,
        explanation:
          item.explanation ||
          (item.kind === 'coding'
            ? 'Solve the linked C++ coding problem in the IDE with all hidden tests passing.'
            : 'Review the concept lesson and trace an example.'),
        correctOptionIndex: item.correctOptionIndex,
        userAnswer: answers[item.id],
      });
    }

    const scorePct = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = scorePct >= Number(a.pass_score_pct);

    const report = {
      correctCount,
      incorrectCount: items.length - correctCount,
      totalCount: items.length,
      scorePct,
      passScorePct: Number(a.pass_score_pct),
      passed,
      timeTakenSec,
      weakConcepts: Array.from(weakConcepts),
      suggestedRevision:
        weakConcepts.size > 0
          ? `Focus revision on: ${Array.from(weakConcepts).join(', ')}. Complete 2 targeted drills per concept before retaking.`
          : 'Excellent mastery across every assessed concept!',
      recommendedNextSteps: passed
        ? 'You met the mastery threshold! Proceed to the next unlocked topic in your DSA Roadmap.'
        : 'Re-read the topic lesson, revisit missed questions in My Coding Notebook, then retry this assessment.',
      breakdown,
    };

    const attemptId = crypto.randomUUID();
    await db.execute(
      `INSERT INTO assessment_attempts (id, assessment_id, user_id, score_pct, passed, correct_count, total_count, time_taken_sec, answers_json, report_json, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        attemptId,
        a.id,
        userId,
        scorePct,
        passed ? 1 : 0,
        correctCount,
        items.length,
        timeTakenSec,
        JSON.stringify(answers),
        JSON.stringify(report),
        new Date().toISOString(),
      ]
    );

    let masteryDelta: { newlyMasteredTopic: string | null; newlyUnlockedTopics: string[] } = {
      newlyMasteredTopic: null,
      newlyUnlockedTopics: [],
    };
    if (a.topic_id) {
      masteryDelta = await recomputeTopicMastery(db, userId, a.topic_id);
    }
    const newAchievements = await checkAndAwardAchievements(db, userId);

    res.json({ attemptId, report, ...masteryDelta, newAchievements });
  }
);

router.get('/attempts/history', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    assessment_title: string;
    assessment_type: string;
    score_pct: number;
    passed: number | boolean;
    correct_count: number;
    total_count: number;
    time_taken_sec: number;
    completed_at: string;
  }>(
    `SELECT aa.*, a.title AS assessment_title, a.assessment_type
     FROM assessment_attempts aa
     JOIN assessments a ON a.id = aa.assessment_id
     WHERE aa.user_id = ?
     ORDER BY aa.completed_at DESC LIMIT 30`,
    [req.user!.id]
  );

  res.json({
    attempts: rows.map((r) => ({
      id: r.id,
      assessmentTitle: r.assessment_title,
      assessmentType: r.assessment_type,
      scorePct: Number(r.score_pct),
      passed: Boolean(r.passed),
      correctCount: Number(r.correct_count),
      totalCount: Number(r.total_count),
      timeTakenSec: Number(r.time_taken_sec),
      completedAt: String(r.completed_at),
    })),
  });
});

export default router;
