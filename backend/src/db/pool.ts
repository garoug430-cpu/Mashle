import pg from 'pg';

const { Pool } = pg;

export interface QueryResultRow {
  [column: string]: unknown;
}

export interface DbQueryResult<T extends QueryResultRow = QueryResultRow> {
  rows: T[];
  rowCount: number | null;
}

export interface DbClient {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<DbQueryResult<T>>;
  transaction<T>(fn: (tx: DbClient) => Promise<T>): Promise<T>;
  close?(): Promise<void>;
}

export function createPgDb(databaseUrl: string): DbClient {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL belum diatur. Periksa file backend/.env');
  }

  const requiresSsl =
    databaseUrl.includes('neon.tech') ||
    databaseUrl.includes('sslmode=require') ||
    process.env.NODE_ENV === 'production';

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    max: process.env.VERCEL ? 3 : 10,
    idleTimeoutMillis: process.env.VERCEL ? 10000 : 30000,
    connectionTimeoutMillis: 10000,
  });

  const wrapClient = (client: pg.Pool | pg.PoolClient): DbClient => ({
    query: async <T extends QueryResultRow = QueryResultRow>(
      text: string,
      params?: unknown[]
    ): Promise<DbQueryResult<T>> => {
      const res = await client.query<T>(text, params);
      return { rows: res.rows, rowCount: res.rowCount };
    },
    transaction: async <T>(fn: (tx: DbClient) => Promise<T>): Promise<T> => {
      if (client !== pool) {
        return fn(wrapClient(client));
      }
      const conn = await pool.connect();
      try {
        await conn.query('BEGIN');
        const result = await fn(wrapClient(conn));
        await conn.query('COMMIT');
        return result;
      } catch (err) {
        await conn.query('ROLLBACK');
        throw err;
      } finally {
        conn.release();
      }
    },
  });

  return {
    ...wrapClient(pool),
    close: async () => {
      await pool.end();
    },
  };
}
