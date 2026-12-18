import { PrismaClient, Prisma } from '../../generated/client';
import { env } from './env';

function normalizeDatabaseUrl(rawUrl: string): string {
  if (
    (rawUrl.includes('127.0.0.1:54329') || rawUrl.includes('localhost:54329')) &&
    !rawUrl.includes('connection_limit=')
  ) {
    const sep = rawUrl.includes('?') ? '&' : '?';
    return `${rawUrl}${sep}connection_limit=1`;
  }
  return rawUrl;
}

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: normalizeDatabaseUrl(env.DATABASE_URL),
    },
  },
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

let schemaEnsured = false;

/**
 * Idempotently ensures additive AI Interview Training columns/table exist even when
 * connecting to an already-running local PGlite instance without wiping seeded records.
 */
export async function ensureInterviewSchema(): Promise<void> {
  if (schemaEnsured) return;
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "InterviewSession"
        ADD COLUMN IF NOT EXISTS "track" TEXT,
        ADD COLUMN IF NOT EXISTS "difficulty" TEXT,
        ADD COLUMN IF NOT EXISTS "focusSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
        ADD COLUMN IF NOT EXISTS "overallScore" DOUBLE PRECISION,
        ADD COLUMN IF NOT EXISTS "summaryFeedback" TEXT;
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "InterviewTurn" (
        "id" TEXT NOT NULL,
        "sessionId" TEXT NOT NULL,
        "questionIndex" INTEGER NOT NULL,
        "questionText" TEXT NOT NULL,
        "expectedKeyPoints" TEXT[] DEFAULT ARRAY[]::TEXT[],
        "candidateAnswer" TEXT,
        "score" DOUBLE PRECISION,
        "strengths" TEXT[] DEFAULT ARRAY[]::TEXT[],
        "improvements" TEXT[] DEFAULT ARRAY[]::TEXT[],
        "idealAnswerHint" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "InterviewTurn_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "InterviewTurn_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "InterviewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "InterviewTurn_sessionId_questionIndex_key"
        ON "InterviewTurn"("sessionId", "questionIndex");
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "InterviewTurn_sessionId_idx"
        ON "InterviewTurn"("sessionId");
    `);
    schemaEnsured = true;
  } catch {
    // Allow retry if initial startup check happens before DB is ready
  }
}

export async function withTenantContext<T>(
  tenantId: string | null,
  role: string,
  fn: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId ?? ''}, true)`;
    await tx.$executeRaw`SELECT set_config('app.current_role', ${role}, true)`;
    return fn(tx);
  });
}
