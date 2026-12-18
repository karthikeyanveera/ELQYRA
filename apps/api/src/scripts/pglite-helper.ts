import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import path from 'node:path';
import fs from 'node:fs';

export interface LocalPgInstance {
  port: number;
  databaseUrl: string;
  stop: () => Promise<void>;
  db: PGlite;
}

export async function startLocalPostgres(options?: {
  port?: number;
  dataDir?: string;
}): Promise<LocalPgInstance> {
  const port = options?.port ?? Number(process.env.PGLITE_PORT || 54329);
  const dataDir = options?.dataDir;

  if (dataDir) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = dataDir ? new PGlite(dataDir) : new PGlite();
  await db.waitReady;

  const res = await db.query<{ datname: string }>(
    "SELECT datname FROM pg_database WHERE datname = 'elqyra'"
  );
  if (res.rows.length === 0) {
    await db.exec('CREATE DATABASE elqyra;');
  }

  const server = new PGLiteSocketServer({
    db,
    port,
    host: '127.0.0.1',
    maxConnections: 25,
  });
  await server.start();

  const databaseUrl = `postgresql://postgres:postgres@127.0.0.1:${port}/elqyra?schema=public&pgbouncer=true&connection_limit=1`;

  return {
    port,
    databaseUrl,
    db,
    stop: async () => {
      await server.stop();
      await db.close();
    },
  };
}
