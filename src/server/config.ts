import dotenv from 'dotenv';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

// Generate ephemeral random secret ONLY for local dev if JWT_SECRET isn't set;
// persist it inside ./data/.dev_jwt_secret so server restarts preserve dev sessions.
function resolveJwtSecret(): string {
  const fromEnv = process.env.JWT_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 24 && !fromEnv.startsWith('change-this')) {
    return fromEnv;
  }
  if (isProd) {
    throw new Error(
      'SECURITY ERROR: JWT_SECRET must be set to a strong secret (>=24 chars) in production.'
    );
  }
  const secretPath = path.resolve(process.cwd(), 'data', '.dev_jwt_secret');
  try {
    if (fs.existsSync(secretPath)) {
      const saved = fs.readFileSync(secretPath, 'utf8').trim();
      if (saved.length >= 32) return saved;
    }
    fs.mkdirSync(path.dirname(secretPath), { recursive: true });
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(48).toString('hex');
  }
}

export const config = {
  isProd,
  port: Number(process.env.PORT || 4000),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  jwtSecret: resolveJwtSecret(),
  sessionTtlHours: Math.max(1, Number(process.env.SESSION_TTL_HOURS || 168)),
  cookieName: 'cma_session',

  db: {
    provider:
      process.env.DATABASE_URL && process.env.DB_PROVIDER !== 'sqlite'
        ? ('postgres' as const)
        : ('sqlite' as const),
    sqlitePath: path.resolve(process.cwd(), process.env.SQLITE_PATH || './data/cpp_mastery.db'),
    databaseUrl: process.env.DATABASE_URL || '',
  },

  runner: {
    provider: (process.env.CODE_RUNNER_PROVIDER || 'local-dev-sandbox') as
      | 'local-dev-sandbox'
      | 'judge0'
      | 'piston',
    allowUnsafeLocal: process.env.ALLOW_UNSAFE_LOCAL_EXECUTION === 'true',
    judge0Url: (process.env.JUDGE0_URL || '').replace(/\/+$/, ''),
    judge0ApiKey: process.env.JUDGE0_API_KEY || '',
    judge0ApiHost: process.env.JUDGE0_API_HOST || '',
    judge0Cpp17LangId: Number(process.env.JUDGE0_CPP17_LANG_ID || 54),
    judge0Cpp20LangId: Number(process.env.JUDGE0_CPP20_LANG_ID || 105),
    pistonUrl: (process.env.PISTON_URL || '').replace(/\/+$/, ''),
    runtimeTimeoutMs: Math.min(10000, Math.max(500, Number(process.env.CPP_RUNTIME_TIMEOUT_MS || 2500))),
    compileTimeoutMs: Math.min(45000, Math.max(5000, Number(process.env.CPP_COMPILE_TIMEOUT_MS || 20000))),
    maxConcurrentRuns: Math.max(1, Number(process.env.CPP_MAX_CONCURRENT_RUNS || 2)),
  },

  ai: {
    provider: (process.env.AI_PROVIDER || 'auto') as
      | 'auto'
      | 'gemini'
      | 'openai'
      | 'ollama'
      | 'local-guided',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    openaiBaseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    ollamaUrl: (process.env.OLLAMA_URL || '').replace(/\/+$/, ''),
    ollamaModel: process.env.OLLAMA_MODEL || 'qwen2.5-coder:7b',
  },

  seed: {
    adminEmail: (process.env.SEED_ADMIN_EMAIL || 'admin@cppmastery.local').toLowerCase(),
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'AdminMastery!2026',
    demoEmail: (process.env.SEED_DEMO_EMAIL || 'learner@cppmastery.local').toLowerCase(),
    demoPassword: process.env.SEED_DEMO_PASSWORD || 'Learner!2026',
  },
};
