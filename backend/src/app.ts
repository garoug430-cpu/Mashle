import cors from 'cors';
import express, { type Express } from 'express';
import helmetImport from 'helmet';
import type { DbClient } from './db/pool.js';
import { AppError, errorHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './routes/auth.js';
import { createLearningRouter } from './routes/learning.js';
import { createLibraryRouter } from './routes/library.js';
import { createProfileRouter } from './routes/profile.js';
import { createWorkoutsRouter } from './routes/workouts.js';

// Kompatibel dengan resolusi modul ESM (lokal) maupun CommonJS (build Vercel)
type HelmetFn = (typeof import('helmet'))['default'];
const helmet = ((helmetImport as unknown as { default?: HelmetFn }).default ??
  helmetImport) as unknown as HelmetFn;

export interface AppDependencies {
  db: DbClient;
  jwtSecret: string;
}

export function createApp({ db, jwtSecret }: AppDependencies): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1');
      res.json({ status: 'ok', service: 'mashle-api', timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  app.use('/auth', createAuthRouter(db, jwtSecret));
  app.use('/', createLearningRouter(db, jwtSecret));
  app.use('/', createLibraryRouter(db));
  app.use('/', createWorkoutsRouter(db, jwtSecret));
  app.use('/', createProfileRouter(db, jwtSecret));

  app.use((_req, _res, next) => {
    next(new AppError(404, 'NOT_FOUND', 'Endpoint tidak ditemukan.'));
  });

  app.use(errorHandler);

  return app;
}
