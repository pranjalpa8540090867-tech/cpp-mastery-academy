import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { getDb, closeDb } from './db/index.js';
import { runSeed } from './db/seed.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.js';
import curriculumRoutes from './routes/curriculum.js';
import questionRoutes from './routes/questions.js';
import judgeRoutes from './routes/judge.js';
import aiRoutes from './routes/ai.js';
import progressRoutes from './routes/progress.js';
import notebookRoutes from './routes/notebook.js';
import assessmentRoutes from './routes/assessments.js';
import adminRoutes from './routes/admin.js';
import learningRoutes from './routes/learning.js';
import { getRunnerSummary } from './services/cppRunner.js';
import { getActiveAiProviderLabel } from './services/aiService.js';

export async function createApp() {
  const db = await getDb();
  await runSeed(db);

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false, // Monaco editor loads web workers & CDN/blob scripts
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (config.corsOrigins.includes(origin) || !config.isProd) {
          return cb(null, true);
        }
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  app.use(
    '/api',
    createRateLimiter({
      windowMs: 60 * 1000,
      max: 180,
      keyPrefix: 'api-global',
    })
  );

  // Health Check
  app.get('/api/health', async (_req, res) => {
    const runner = await getRunnerSummary();
    res.json({
      ok: true,
      name: 'C++ Mastery Academy API',
      dbProvider: db.provider,
      runnerProvider: runner.provider,
      compilerInfo: runner.compilerInfo,
      aiProvider: getActiveAiProviderLabel(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/curriculum', curriculumRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/judge', judgeRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/progress', progressRoutes);
  app.use('/api/notebook', notebookRoutes);
  app.use('/api/assessments', assessmentRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/learning', learningRoutes);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built Vite SPA in production
  const clientDist = path.resolve(process.cwd(), 'dist', 'client');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Global error handler (never leaks stack traces in prod)
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('[API Error]', err.message);
      res.status(500).json({
        error: config.isProd ? 'Internal server error.' : err.message || 'Internal server error.',
      });
    }
  );

  return app;
}

const isEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase().includes(path.normalize('server/index').toLowerCase());

if (isEntry) {
  createApp()
    .then((app) => {
      const server = app.listen(config.port, () => {
        console.log(`\n🚀 C++ Mastery Academy API running at http://localhost:${config.port}`);
        console.log(`   Database : ${config.db.provider.toUpperCase()}`);
        console.log(`   Runner   : ${config.runner.provider}`);
        console.log(`   AI Mode  : ${getActiveAiProviderLabel()}\n`);
      });

      const shutdown = async () => {
        server.close();
        await closeDb();
        process.exit(0);
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err) => {
      console.error('Fatal startup error:', err);
      process.exit(1);
    });
}
