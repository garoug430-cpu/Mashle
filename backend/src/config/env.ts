import dotenv from 'dotenv';

dotenv.config();

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  jwtSecret: string;
}

export function loadEnv(): EnvConfig {
  const port = Number(process.env.PORT ?? 4000);
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  const databaseUrl = process.env.DATABASE_URL ?? '';
  const jwtSecret = process.env.JWT_SECRET ?? 'dev-secret-change-me-in-production-32chars';

  return {
    port: Number.isFinite(port) && port > 0 ? port : 4000,
    nodeEnv,
    databaseUrl,
    jwtSecret,
  };
}
