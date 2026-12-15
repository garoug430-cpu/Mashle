import type { Express, Request, Response } from 'express';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createPgDb, type DbClient } from '../src/db/pool.js';

// Reuse Express app & Neon pool across warm Vercel serverless invocations
const globalForVercel = globalThis as unknown as {
  __mashleApp?: Express;
  __mashleDb?: DbClient;
};

function getApp(): Express {
  if (!globalForVercel.__mashleApp) {
    const env = loadEnv();
    const db = globalForVercel.__mashleDb ?? createPgDb(env.databaseUrl);
    globalForVercel.__mashleDb = db;
    globalForVercel.__mashleApp = createApp({ db, jwtSecret: env.jwtSecret });
  }
  return globalForVercel.__mashleApp;
}

export default function handler(req: Request, res: Response) {
  return getApp()(req, res);
}
