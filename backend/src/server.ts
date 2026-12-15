import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { createPgDb } from './db/pool.js';

const env = loadEnv();
const db = createPgDb(env.databaseUrl);
const app = createApp({ db, jwtSecret: env.jwtSecret });

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`MASHLE API berjalan di http://localhost:${env.port}`);
});

async function shutdown() {
  server.close(async () => {
    await db.close?.();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
