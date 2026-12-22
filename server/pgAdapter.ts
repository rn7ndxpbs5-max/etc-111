/**
 * ETC — Lightweight PostgreSQL Readiness Helper
 *
 * Keeps the server Google-independent and runnable even when DATABASE_URL is unset
 * (gracefully continuing in local persistent-volume mode). When DATABASE_URL is set
 * and the optional `pg` package is installed, probes live PostgreSQL connectivity
 * for /health and /api/health without leaking connection credentials.
 */

export interface PostgresHealthStatus {
  configured: boolean;
  connected: boolean;
  mode: 'postgresql' | 'file-store';
  error?: string;
}

export function isPostgresConfigured(env: Record<string, string | undefined> = process.env): boolean {
  const url = String(env.DATABASE_URL || '').trim();
  return /^postgres(ql)?:\/\//i.test(url);
}

export async function checkPostgresHealth(
  env: Record<string, string | undefined> = process.env
): Promise<PostgresHealthStatus> {
  if (!isPostgresConfigured(env)) {
    return {
      configured: false,
      connected: false,
      mode: 'file-store',
    };
  }

  try {
    // Optional dynamic import so standalone deployments without pg installed stay clean
    const pgModuleName = 'pg';
    const pgModule = (await import(pgModuleName)) as {
      Client: new (config: { connectionString: string; connectionTimeoutMillis: number }) => {
        connect(): Promise<void>;
        query(text: string): Promise<unknown>;
        end(): Promise<void>;
      };
    };
    const client = new pgModule.Client({
      connectionString: String(env.DATABASE_URL).trim(),
      connectionTimeoutMillis: 2500,
    });
    await client.connect();
    try {
      await client.query('SELECT 1');
      return {
        configured: true,
        connected: true,
        mode: 'postgresql',
      };
    } finally {
      await client.end().catch(() => undefined);
    }
  } catch (err) {
    return {
      configured: true,
      connected: false,
      mode: 'postgresql',
      error: err instanceof Error ? err.message : 'Unable to probe PostgreSQL connection',
    };
  }
}
