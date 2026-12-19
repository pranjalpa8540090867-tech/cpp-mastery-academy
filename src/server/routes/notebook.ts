import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { safeJsonParse, type SqlParam } from '../db/adapter.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { scheduleRevision } from '../services/masteryService.js';
import type { NoteDTO, RevisionItemDTO } from '../../shared/types.js';

const router = Router();

router.get('/revisions', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    question_id: string;
    question_code: string;
    question_title: string;
    question_slug: string;
    topic_title: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
    reason: RevisionItemDTO['reason'];
    ease_factor: number;
    interval_days: number;
    repetitions: number;
    due_date: string;
    last_reviewed_at: string | null;
    resolved: number | boolean;
  }>(
    `SELECT r.*, q.code AS question_code, q.title AS question_title, q.slug AS question_slug,
            q.difficulty_level, q.difficulty_band, t.title AS topic_title
     FROM revision_items r
     JOIN questions q ON q.id = r.question_id
     JOIN topics t ON t.id = q.topic_id
     WHERE r.user_id = ?
     ORDER BY r.resolved ASC, r.due_date ASC`,
    [req.user!.id]
  );

  res.json({
    revisions: rows.map((r) => ({
      id: r.id,
      questionId: r.question_id,
      questionCode: r.question_code,
      questionTitle: r.question_title,
      questionSlug: r.question_slug,
      topicTitle: r.topic_title,
      difficultyLevel: Number(r.difficulty_level),
      difficultyBand: r.difficulty_band,
      reason: r.reason,
      easeFactor: Number(r.ease_factor),
      intervalDays: Number(r.interval_days),
      repetitions: Number(r.repetitions),
      dueDate: String(r.due_date).slice(0, 10),
      lastReviewedAt: r.last_reviewed_at ? String(r.last_reviewed_at) : null,
      resolved: Boolean(r.resolved),
    })),
  });
});

router.post(
  '/revisions/:id/review',
  requireAuth,
  validateBody(z.object({ quality: z.number().int().min(0).max(5) })),
  async (req: AuthenticatedRequest, res) => {
    const db = await getDb();
    const item = await db.queryOne<{ question_id: string; reason: RevisionItemDTO['reason'] }>(
      `SELECT question_id, reason FROM revision_items WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user!.id]
    );
    if (!item) {
      res.status(404).json({ error: 'Revision item not found.' });
      return;
    }
    await scheduleRevision(
      db,
      req.user!.id,
      item.question_id,
      item.reason,
      (req.body as { quality: number }).quality
    );
    res.json({ ok: true });
  }
);

router.get('/notes', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const { type, search, questionId } = req.query as Record<string, string | undefined>;
  const where: string[] = ['n.user_id = ?'];
  const params: SqlParam[] = [req.user!.id];

  if (type && ['note', 'mistake', 'syntax', 'concept', 'saved_solution'].includes(type)) {
    where.push('n.note_type = ?');
    params.push(type);
  }
  if (questionId) {
    where.push('n.question_id = ?');
    params.push(questionId);
  }
  if (search?.trim()) {
    const like = `%${search.trim().toLowerCase()}%`;
    where.push('(LOWER(n.title) LIKE ? OR LOWER(n.content) LIKE ?)');
    params.push(like, like);
  }

  const rows = await db.query<{
    id: string;
    question_id: string | null;
    question_code: string | null;
    question_title: string | null;
    topic_id: string | null;
    topic_title: string | null;
    note_type: NoteDTO['noteType'];
    title: string;
    content: string;
    code_snippet: string | null;
    tags_json: string;
    is_pinned: number | boolean;
    updated_at: string;
  }>(
    `SELECT n.*, q.code AS question_code, q.title AS question_title, t.title AS topic_title
     FROM notes n
     LEFT JOIN questions q ON q.id = n.question_id
     LEFT JOIN topics t ON t.id = n.topic_id
     WHERE ${where.join(' AND ')}
     ORDER BY n.is_pinned DESC, n.updated_at DESC`,
    params
  );

  res.json({
    notes: rows.map((r) => ({
      id: r.id,
      questionId: r.question_id,
      questionCode: r.question_code,
      questionTitle: r.question_title,
      topicId: r.topic_id,
      topicTitle: r.topic_title,
      noteType: r.note_type,
      title: r.title,
      content: r.content,
      codeSnippet: r.code_snippet,
      tags: safeJsonParse<string[]>(r.tags_json, []),
      isPinned: Boolean(r.is_pinned),
      updatedAt: String(r.updated_at),
    })),
  });
});

const noteSchema = z.object({
  questionId: z.string().nullable().optional(),
  topicId: z.string().nullable().optional(),
  noteType: z.enum(['note', 'mistake', 'syntax', 'concept', 'saved_solution']).default('note'),
  title: z.string().min(2).max(160),
  content: z.string().min(1).max(10000),
  codeSnippet: z.string().max(10000).nullable().optional(),
  tags: z.array(z.string()).default([]),
  isPinned: z.boolean().default(false),
});

router.post('/notes', requireAuth, validateBody(noteSchema), async (req: AuthenticatedRequest, res) => {
  const b = req.body as z.infer<typeof noteSchema>;
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.execute(
    `INSERT INTO notes (id, user_id, question_id, topic_id, note_type, title, content, code_snippet, tags_json, is_pinned, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      req.user!.id,
      b.questionId ?? null,
      b.topicId ?? null,
      b.noteType,
      b.title,
      b.content,
      b.codeSnippet ?? null,
      JSON.stringify(b.tags),
      b.isPinned ? 1 : 0,
      now,
      now,
    ]
  );

  res.status(201).json({ id });
});

router.patch('/notes/:id', requireAuth, validateBody(noteSchema.partial()), async (req: AuthenticatedRequest, res) => {
  const b = req.body as Partial<z.infer<typeof noteSchema>>;
  const db = await getDb();
  const existing = await db.queryOne<{ id: string }>(
    `SELECT id FROM notes WHERE id = ? AND user_id = ?`,
    [req.params.id, req.user!.id]
  );
  if (!existing) {
    res.status(404).json({ error: 'Note not found.' });
    return;
  }

  const fields: string[] = [];
  const params: SqlParam[] = [];
  if (b.title !== undefined) { fields.push('title = ?'); params.push(b.title); }
  if (b.content !== undefined) { fields.push('content = ?'); params.push(b.content); }
  if (b.noteType !== undefined) { fields.push('note_type = ?'); params.push(b.noteType); }
  if (b.codeSnippet !== undefined) { fields.push('code_snippet = ?'); params.push(b.codeSnippet); }
  if (b.tags !== undefined) { fields.push('tags_json = ?'); params.push(JSON.stringify(b.tags)); }
  if (b.isPinned !== undefined) { fields.push('is_pinned = ?'); params.push(b.isPinned ? 1 : 0); }
  fields.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(req.params.id, req.user!.id);

  await db.execute(`UPDATE notes SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, params);
  res.json({ ok: true });
});

router.delete('/notes/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  await db.execute(`DELETE FROM notes WHERE id = ? AND user_id = ?`, [req.params.id, req.user!.id]);
  res.json({ ok: true });
});

router.get('/saved', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    code: string;
    title: string;
    slug: string;
    topic_title: string;
    difficulty_level: number;
    difficulty_band: 'easy' | 'medium' | 'hard';
    saved_at: string;
    user_status: string | null;
  }>(
    `SELECT q.id, q.code, q.title, q.slug, t.title AS topic_title, q.difficulty_level, q.difficulty_band,
            sq.saved_at, up.status AS user_status
     FROM saved_questions sq
     JOIN questions q ON q.id = sq.question_id
     JOIN topics t ON t.id = q.topic_id
     LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id = sq.user_id
     WHERE sq.user_id = ?
     ORDER BY sq.saved_at DESC`,
    [req.user!.id]
  );

  res.json({
    saved: rows.map((r) => ({
      id: r.id,
      code: r.code,
      title: r.title,
      slug: r.slug,
      topicTitle: r.topic_title,
      difficultyLevel: Number(r.difficulty_level),
      difficultyBand: r.difficulty_band,
      userStatus: r.user_status || 'not_started',
      savedAt: String(r.saved_at),
    })),
  });
});

export default router;
