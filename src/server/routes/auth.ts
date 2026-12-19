import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import {
  createSession,
  getUserProfile,
  hashPassword,
  initializeUserMastery,
  revokeSession,
  verifyPassword,
} from '../services/authService.js';

const router = Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  keyPrefix: 'auth',
  message: 'Too many authentication attempts. Please try again in a few minutes.',
});

const registerSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(80),
  experienceLevel: z
    .enum(['absolute_beginner', 'beginner', 'intermediate', 'advanced'])
    .optional(),
  dailyGoal: z.number().int().min(1).max(30).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(128),
});

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(80).optional(),
  experienceLevel: z
    .enum(['absolute_beginner', 'beginner', 'intermediate', 'advanced'])
    .optional(),
  dailyGoal: z.number().int().min(1).max(30).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  preferredStd: z.enum(['cpp14', 'cpp17', 'cpp20']).optional(),
  onboardingCompleted: z.boolean().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

function setSessionCookie(res: import('express').Response, token: string, expiresAt: Date) {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    expires: expiresAt,
    path: '/',
  });
}

router.post('/register', authLimiter, validateBody(registerSchema), async (req, res) => {
  const { email, password, displayName, experienceLevel, dailyGoal } = req.body as z.infer<
    typeof registerSchema
  >;
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();

  const existing = await db.queryOne<{ id: string }>(`SELECT id FROM users WHERE email = ?`, [
    normalizedEmail,
  ]);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const userId = crypto.randomUUID();
  const passwordHash = hashPassword(password);

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT INTO users (id, email, password_hash, role, email_verified) VALUES (?, ?, ?, 'student', 0)`,
      [userId, normalizedEmail, passwordHash]
    );
    await tx.execute(
      `INSERT INTO user_profiles (user_id, display_name, experience_level, daily_goal, theme, preferred_std, onboarding_completed)
       VALUES (?, ?, ?, ?, 'dark', 'cpp17', 0)`,
      [userId, displayName.trim(), experienceLevel || 'absolute_beginner', dailyGoal || 2]
    );
  });

  await initializeUserMastery(db, userId);

  const session = await createSession(db, userId, 'student', {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });
  setSessionCookie(res, session.token, session.expiresAt);
  const profile = await getUserProfile(db, userId);
  res.status(201).json({ user: profile, token: session.token });
});

router.post('/login', authLimiter, validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();

  const user = await db.queryOne<{
    id: string;
    password_hash: string;
    role: 'student' | 'admin';
  }>(`SELECT id, password_hash, role FROM users WHERE email = ?`, [normalizedEmail]);

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  await initializeUserMastery(db, user.id);

  const session = await createSession(db, user.id, user.role, {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  });
  setSessionCookie(res, session.token, session.expiresAt);
  const profile = await getUserProfile(db, user.id);
  res.json({ user: profile, token: session.token });
});

router.post('/logout', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  if (req.user?.sessionId) {
    await revokeSession(db, req.user.sessionId);
  }
  res.clearCookie(config.cookieName, { path: '/' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const profile = await getUserProfile(db, req.user!.id);
  if (!profile) {
    res.status(404).json({ error: 'User profile not found.' });
    return;
  }
  res.json({
    user: profile,
    dbInfo: {
      provider: db.provider,
      persistent: true,
      location: db.provider === 'sqlite' ? './data/cpp_mastery.db (Permanent Local SQLite DB)' : 'PostgreSQL / Supabase Cloud DB',
    },
  });
});

router.get('/export-progress', requireAuth, async (req: AuthenticatedRequest, res) => {
  const db = await getDb();
  const userId = req.user!.id;
  const profile = await getUserProfile(db, userId);
  const progress = await db.query(`SELECT question_id, status, attempts_count, best_time_ms, first_solved_at FROM user_progress WHERE user_id = ?`, [userId]);
  const notes = await db.query(`SELECT note_type, title, content, code_snippet, updated_at FROM notes WHERE user_id = ?`, [userId]);
  const tuts = await db.query(`SELECT topic_slug, completed_at FROM tutorial_reads WHERE user_id = ?`, [userId]);
  const blanks = await db.query(`SELECT challenge_code, solved, attempts_count FROM fill_blank_attempts WHERE user_id = ?`, [userId]);
  res.json({
    exportedAt: new Date().toISOString(),
    profile,
    progress,
    notes,
    tutorialsCompleted: tuts,
    fillBlankProgress: blanks,
  });
});

router.patch('/profile', requireAuth, validateBody(updateProfileSchema), async (req: AuthenticatedRequest, res) => {
  const body = req.body as z.infer<typeof updateProfileSchema>;
  const db = await getDb();
  const fields: string[] = [];
  const params: (string | number | boolean | null)[] = [];

  if (body.displayName !== undefined) {
    fields.push('display_name = ?');
    params.push(body.displayName.trim());
  }
  if (body.experienceLevel !== undefined) {
    fields.push('experience_level = ?');
    params.push(body.experienceLevel);
  }
  if (body.dailyGoal !== undefined) {
    fields.push('daily_goal = ?');
    params.push(body.dailyGoal);
  }
  if (body.theme !== undefined) {
    fields.push('theme = ?');
    params.push(body.theme);
  }
  if (body.preferredStd !== undefined) {
    fields.push('preferred_std = ?');
    params.push(body.preferredStd);
  }
  if (body.onboardingCompleted !== undefined) {
    fields.push('onboarding_completed = ?');
    params.push(body.onboardingCompleted ? 1 : 0);
  }

  if (fields.length > 0) {
    fields.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(req.user!.id);
    await db.execute(`UPDATE user_profiles SET ${fields.join(', ')} WHERE user_id = ?`, params);
  }

  const profile = await getUserProfile(db, req.user!.id);
  res.json({ user: profile });
});

router.post(
  '/change-password',
  requireAuth,
  validateBody(changePasswordSchema),
  async (req: AuthenticatedRequest, res) => {
    const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
    const db = await getDb();
    const user = await db.queryOne<{ password_hash: string }>(
      `SELECT password_hash FROM users WHERE id = ?`,
      [req.user!.id]
    );
    if (!user || !verifyPassword(currentPassword, user.password_hash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    await db.execute(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`, [
      hashPassword(newPassword),
      new Date().toISOString(),
      req.user!.id,
    ]);
    res.json({ ok: true });
  }
);

export default router;
