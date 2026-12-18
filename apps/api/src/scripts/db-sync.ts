import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { startLocalPostgres } from './pglite-helper';

function runAsync(command: string, args: string[], envVars: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
      env: envVars,
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function main() {
  const dataDir = path.resolve(process.cwd(), '../../.pglite-data');
  const pg = await startLocalPostgres({ port: 54329, dataDir });
  try {
    await runAsync('npx', ['prisma', 'db', 'push', '--skip-generate'], {
      ...process.env,
      DATABASE_URL: pg.databaseUrl,
    });

    const rlsPath = path.resolve(process.cwd(), 'prisma/rls_policies.sql');
    if (fs.existsSync(rlsPath)) {
      const rlsSql = fs.readFileSync(rlsPath, 'utf8');
      await pg.db.exec(rlsSql);
      console.log('[ELQYRA] Applied PostgreSQL Row Level Security policies');
    }

    if (process.argv.includes('--seed')) {
      await runAsync('npx', ['tsx', 'prisma/seed.ts'], {
        ...process.env,
        DATABASE_URL: pg.databaseUrl,
      });
    }
  } finally {
    await pg.stop();
  }
}

main().catch((err) => {
  console.error('DB sync failed:', err);
  process.exit(1);
});
