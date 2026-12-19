import crypto from 'node:crypto';
import { config } from '../config.js';
import type { DbAdapter } from '../db/adapter.js';
import type { UserProfile, UserRole } from '../../shared/types.js';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export interface JwtPayload {
  sub: string;
  role: UserRole;
  sid: string;
  iat: number;
  exp: number;
}

export function signJwt(userId: string, role: UserRole, sessionId: string): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + config.sessionTtlHours * 3600;
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({ sub: userId, role, sid: sessionId, iat: now, exp }));
  const signingInput = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', config.jwtSecret).update(signingInput).digest()
  );
  return `${signingInput}.${signature}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, payload, signature] = parts;
    const signingInput = `${header}.${payload}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', config.jwtSecret).update(signingInput).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(base64UrlDecode(payload)) as JwtPayload;
    if (!decoded.sub || !decoded.sid || !decoded.exp) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export async function createSession(
  db: DbAdapter,
  userId: string,
  role: UserRole,
  meta: { ip?: string; userAgent?: string } = {}
): Promise<{ token: string; sessionId: string; expiresAt: Date }> {
  const sessionId = crypto.randomUUID();
  const token = signJwt(userId, role, sessionId);
  const expiresAt = new Date(Date.now() + config.sessionTtlHours * 3600 * 1000);
  await db.execute(
    `INSERT INTO user_sessions (id, user_id, token_hash, expires_at, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      sessionId,
      userId,
      sha256(token),
      expiresAt.toISOString(),
      meta.ip?.slice(0, 64) ?? null,
      meta.userAgent?.slice(0, 200) ?? null,
    ]
  );
  return { token, sessionId, expiresAt };
}

export async function revokeSession(db: DbAdapter, sessionId: string): Promise<void> {
  await db.execute(`UPDATE user_sessions SET revoked_at = ? WHERE id = ?`, [
    new Date().toISOString(),
    sessionId,
  ]);
}

export async function getUserProfile(db: DbAdapter, userId: string): Promise<UserProfile | null> {
  const row = await db.queryOne<{
    id: string;
    email: string;
    role: UserRole;
    created_at: string;
    display_name: string;
    avatar_url: string | null;
    experience_level: UserProfile['experienceLevel'];
    daily_goal: number;
    current_stage_id: string | null;
    current_topic_id: string | null;
    streak_current: number;
    streak_longest: number;
    last_active_date: string | null;
    total_xp: number;
    theme: 'dark' | 'light';
    preferred_std: 'cpp14' | 'cpp17' | 'cpp20';
    onboarding_completed: number | boolean;
  }>(
    `SELECT u.id, u.email, u.role, u.created_at,
            p.display_name, p.avatar_url, p.experience_level, p.daily_goal,
            p.current_stage_id, p.current_topic_id, p.streak_current, p.streak_longest,
            p.last_active_date, p.total_xp, p.theme, p.preferred_std, p.onboarding_completed
     FROM users u
     JOIN user_profiles p ON p.user_id = u.id
     WHERE u.id = ?`,
    [userId]
  );
  if (!row) return null;
  return {
    userId: row.id,
    email: row.email,
    role: row.role,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    experienceLevel: row.experience_level,
    dailyGoal: Number(row.daily_goal),
    currentStageId: row.current_stage_id,
    currentTopicId: row.current_topic_id,
    streakCurrent: Number(row.streak_current),
    streakLongest: Number(row.streak_longest),
    lastActiveDate: row.last_active_date ? String(row.last_active_date).slice(0, 10) : null,
    totalXp: Number(row.total_xp),
    theme: row.theme === 'light' ? 'light' : 'dark',
    preferredStd: row.preferred_std,
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: String(row.created_at),
  };
}

export async function initializeUserMastery(db: DbAdapter, userId: string): Promise<void> {
  const topics = await db.query<{
    id: string;
    stage_number: number;
    order_index: number;
    min_practice_required: number;
  }>(
    `SELECT t.id, s.stage_number, t.order_index, t.min_practice_required
     FROM topics t
     JOIN learning_stages s ON s.id = t.stage_id
     WHERE t.is_published = 1
     ORDER BY s.stage_number ASC, t.order_index ASC`
  );
  // Unlock Stage 1 first two topics for a welcoming start, lock later topics until mastery!
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    const unlocked = i < 2 ? 1 : 0;
    await db.execute(
      `INSERT INTO topic_mastery (user_id, topic_id, is_unlocked, is_mastered, practice_solved, practice_required)
       VALUES (?, ?, ?, 0, 0, ?)
       ON CONFLICT (user_id, topic_id) DO NOTHING`,
      [userId, t.id, unlocked, t.min_practice_required]
    );
  }
  if (topics[0]) {
    const firstStage = await db.queryOne<{ stage_id: string }>(
      `SELECT stage_id FROM topics WHERE id = ?`,
      [topics[0].id]
    );
    await db.execute(
      `UPDATE user_profiles SET current_stage_id = COALESCE(current_stage_id, ?), current_topic_id = COALESCE(current_topic_id, ?) WHERE user_id = ?`,
      [firstStage?.stage_id ?? null, topics[0].id, userId]
    );
  }
}
