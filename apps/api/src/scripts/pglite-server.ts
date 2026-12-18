import path from 'node:path';
import dotenv from 'dotenv';
import { startLocalPostgres } from './pglite-helper';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

async function main() {
  const port = Number(process.env.PGLITE_PORT || 54329);
  const dataDir = path.resolve(
    process.cwd(),
    '../../',
    process.env.PGLITE_DATA_DIR || '.pglite-data'
  );
  const pg = await startLocalPostgres({ port, dataDir });
  console.log(`[ELQYRA PGlite] PostgreSQL server listening on 127.0.0.1:${pg.port} (data: ${dataDir})`);

  const shutdown = async () => {
    await pg.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start PGlite PostgreSQL server:', err);
  process.exit(1);
});
