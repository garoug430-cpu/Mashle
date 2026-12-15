import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from '../config/env.js';
import { createPgDb, type DbClient } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(db: DbClient): Promise<void> {
  const localPath = path.join(__dirname, 'migrations', '001_init.sql');
  const fallbackPath = path.resolve(process.cwd(), 'src', 'db', 'migrations', '001_init.sql');
  let sql: string;
  try {
    sql = await fs.readFile(localPath, 'utf-8');
  } catch {
    sql = await fs.readFile(fallbackPath, 'utf-8');
  }
  await db.query(sql);
}

async function main() {
  const env = loadEnv();
  const db = createPgDb(env.databaseUrl);
  try {
    console.log('Menjalankan migrasi database MASHLE...');
    await runMigrations(db);
    console.log('Migrasi selesai!');
  } finally {
    await db.close?.();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main().catch((err) => {
    console.error('Migrasi gagal:', err);
    process.exit(1);
  });
}
