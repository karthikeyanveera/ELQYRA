import { Router, Request, Response, NextFunction } from 'express';
import {
  createInterviewSessionSchema,
  submitInterviewAnswerSchema,
  INTERVIEW_TRACKS,
} from '@elqyra/shared';
import { prisma, ensureInterviewSchema } from '../config/db';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/errorHandler';
import { aiService, GeminiSchemaType } from '../modules/ai/ai.service';

export const interviewsRouter = Router();

const TOTAL_QUESTIONS = 5;

interface TrackQuestionTemplate {
  questionText: string;
  expectedKeyPoints: string[];
  idealAnswerHint: string;
}

const FALLBACK_QUESTION_BANK: Record<string, TrackQuestionTemplate[]> = {
  'DSA & Problem Solving': [
    {
      questionText:
        'Given an unsorted array of integers and a target sum, how would you find two indices that add up to the target in linear time? Explain your data structure choice and edge cases.',
      expectedKeyPoints: ['hash map', 'O(n) time', 'O(n) space', 'duplicate values', 'complement'],
      idealAnswerHint:
        'Store each seen value -> index in a HashMap while scanning once. Check if (target - nums[i]) already exists before inserting nums[i] so duplicates like [3,3] work in O(n) time and O(n) space.',
    },
    {
      questionText:
        'How does sliding window differ from two pointers, and how would you find the longest substring without repeating characters?',
      expectedKeyPoints: ['window boundaries', 'set or map', 'shrink left pointer', 'O(n)', 'character index'],
      idealAnswerHint:
        'Maintain a dynamic window [left, right] and a map of last-seen character indices. When a duplicate enters inside the window, advance left to lastSeen + 1 in O(n) time.',
    },
    {
      questionText:
        'Compare BFS and DFS on a graph or tree. When would you choose BFS over DFS in an interview problem?',
      expectedKeyPoints: ['queue vs stack', 'shortest path', 'unweighted', 'space complexity', 'level order'],
      idealAnswerHint:
        'BFS uses a queue and guarantees the shortest path in unweighted graphs; DFS uses recursion/stack and fits topological sort, cycle detection, or backtracking.',
    },
    {
      questionText:
        'Explain memoization vs tabulation in Dynamic Programming using a concrete example such as Climbing Stairs or 0/1 Knapsack.',
      expectedKeyPoints: ['overlapping subproblems', 'optimal substructure', 'top-down', 'bottom-up', 'space optimization'],
      idealAnswerHint:
        'Top-down memoization caches recursive calls; bottom-up tabulation fills a DP table iteratively and can often compress space from O(n) or O(n*W) to O(1) or O(W).',
    },
    {
      questionText:
        'How would you detect a cycle in a singly linked list in O(1) extra space, and how do you find the cycle start node?',
      expectedKeyPoints: ['Floyd', 'slow and fast pointer', 'meeting point', 'reset pointer', 'O(1) space'],
      idealAnswerHint:
        'Use Floyd’s tortoise-and-hare pointers moving 1 and 2 steps. Once they meet, reset one pointer to head and advance both 1 step at a time to locate the cycle entry.',
    },
  ],
  'Full-Stack Web': [
    {
      questionText:
        'Walk through what happens end-to-end when a React SPA sends an authenticated API request using JWT access and refresh tokens.',
      expectedKeyPoints: ['Authorization Bearer', '401 interceptor', 'refresh rotation', 'HTTPOnly or storage', 'validation'],
      idealAnswerHint:
        'Client attaches Bearer access token; on 401 expiry, a single-flight refresh call exchanges the refresh token (rotating and revoking the old hash in DB) and retries the original request.',
    },
    {
      questionText:
        'How do you prevent SQL injection, XSS, and cross-tenant data leaks in a multi-tenant REST API?',
      expectedKeyPoints: ['parameterized queries', 'ORM', 'input validation', 'tenantId scoping', 'RBAC'],
      idealAnswerHint:
        'Use parameterized ORM queries (Prisma), Zod schema validation, strict backend RBAC + tenantId enforcement from verified JWT claims, and HTML escaping/CSP headers.',
    },
    {
      questionText:
        'Compare client-side state (React useState/Context) with server-state caching (TanStack Query). How do you avoid stale UI after mutations?',
      expectedKeyPoints: ['cache invalidation', 'staleTime', 'optimistic updates', 'loading and error states', 'queryKey'],
      idealAnswerHint:
        'TanStack Query manages fetching, retries, caching, and deduplication by queryKey; mutations call invalidateQueries on success to keep server-derived views synchronized.',
    },
    {
      questionText:
        'When a database-backed API endpoint slows down under load, what steps do you take to diagnose and optimize it?',
      expectedKeyPoints: ['EXPLAIN ANALYZE', 'indexes', 'N+1 queries', 'pagination', 'Redis caching'],
      idealAnswerHint:
        'Profile slow queries with EXPLAIN ANALYZE, add composite indexes, eliminate N+1 loops with eager joins/selects, enforce pagination, and cache hot reads in Redis.',
    },
    {
      questionText:
        'Explain idempotency in REST APIs and why it matters for payment or application submission endpoints.',
      expectedKeyPoints: ['PUT vs POST', 'idempotency key', 'unique constraint', 'retry safety', 'status codes'],
      idealAnswerHint:
        'Idempotent operations produce the same state on repeated retries. Use unique constraints or client idempotency keys stored atomically so network retries never create duplicate records.',
    },
  ],
  'Core CS / OS & DBMS': [
    {
      questionText:
        'Explain the difference between a process and a thread, including memory sharing and context-switch overhead.',
      expectedKeyPoints: ['address space', 'heap vs stack', 'context switch', 'PCB', 'synchronization'],
      idealAnswerHint:
        'Processes have isolated virtual address spaces; threads within a process share heap/code/file descriptors while keeping separate stacks and registers, making thread context switches faster.',
    },
    {
      questionText:
        'What are the four Coffman conditions for deadlock, and how do databases or operating systems prevent or recover from deadlocks?',
      expectedKeyPoints: ['mutual exclusion', 'hold and wait', 'no preemption', 'circular wait', 'lock ordering'],
      idealAnswerHint:
        'Deadlock requires mutual exclusion, hold-and-wait, no preemption, and circular wait. Break circular wait via canonical lock ordering or detect/abort cycles using wait-for graphs.',
    },
    {
      questionText:
        'Explain ACID properties in a relational database and how MVCC supports concurrent reads without blocking writes.',
      expectedKeyPoints: ['atomicity', 'consistency', 'isolation', 'durability', 'snapshot or MVCC'],
      idealAnswerHint:
        'ACID ensures all-or-nothing transactions, valid invariants, isolation levels, and WAL durability. PostgreSQL MVCC keeps tuple versions so readers see consistent snapshots without blocking writers.',
    },
    {
      questionText:
        'How does a B-Tree index speed up SQL queries, and when can an index hurt write performance or go unused?',
      expectedKeyPoints: ['O(log n)', 'write amplification', 'leftmost prefix', 'selectivity', 'sequential scan'],
      idealAnswerHint:
        'B-Trees keep sorted balanced pages for O(log n) lookups and range scans. Excessive indexes slow INSERT/UPDATE/DELETE, and low selectivity or leading wildcards can cause sequential scans.',
    },
    {
      questionText:
        'Compare TCP and UDP at the transport layer, including handshake, congestion control, and real-world use cases.',
      expectedKeyPoints: ['3-way handshake', 'reliability', 'ordering', 'congestion control', 'low latency'],
      idealAnswerHint:
        'TCP guarantees ordered, reliable delivery via 3-way handshake, ACKs, and congestion control (HTTP, DBs); UDP trades reliability for minimal latency (video streaming, DNS, gaming).',
    },
  ],
  'System Design': [
    {
      questionText:
        'How would you design a rate limiter for a multi-tenant SaaS API gateway handling 50,000 requests per second?',
      expectedKeyPoints: ['token bucket or sliding window', 'Redis', 'atomic Lua', 'tenant key', '429 headers'],
      idealAnswerHint:
        'Use Redis-backed Token Bucket or Sliding Window Counter keyed by tenantId/IP with atomic Lua scripts, returning HTTP 429 and Retry-After headers.',
    },
    {
      questionText:
        'Design a URL shortener (like bit.ly). Cover key generation, read/write scaling, caching, and database partitioning.',
      expectedKeyPoints: ['base62', 'read-heavy ratio', 'Redis cache', 'sharding', '301 vs 302'],
      idealAnswerHint:
        'Reads heavily outnumber writes (~100:1). Generate unique base62 IDs (counter/Snowflake), cache hot keys in Redis, shard DB by short key hash, and return 302 for analytics tracking.',
    },
    {
      questionText:
        'How would you architect an isolated online code-execution service for thousands of concurrent students during a contest?',
      expectedKeyPoints: ['message queue', 'ephemeral containers', 'resource limits', 'network isolation', 'async polling'],
      idealAnswerHint:
        'Decouple API ingestion from execution using a Redis/RabbitMQ queue, run submissions in ephemeral network-disabled containers with CPU/memory/time cgroups, and stream results via WebSockets.',
    },
    {
      questionText:
        'Explain horizontal database scaling strategies: read replicas, consistent hashing, and sharding trade-offs.',
      expectedKeyPoints: ['read replicas', 'replication lag', 'shard key', 'cross-shard joins', 'consistent hashing'],
      idealAnswerHint:
        'Start with read replicas for read scaling (watching replication lag), then shard by tenant or user ID using consistent hashing while avoiding cross-shard joins and hot keys.',
    },
    {
      questionText:
        'How do you design reliable asynchronous notifications (email, push, in-app) with retries and dead-letter handling?',
      expectedKeyPoints: ['queue', 'exponential backoff', 'dead letter queue', 'idempotency', 'user preferences'],
      idealAnswerHint:
        'Publish events to a durable queue, respect user preferences, retry transient provider failures with exponential backoff + jitter, and route exhausted jobs to a Dead-Letter Queue.',
    },
  ],
  'HR & Behavioral': [
    {
      questionText:
        'Tell me about a time you faced a difficult technical setback or tight deadline on a project. How did you handle it?',
      expectedKeyPoints: ['situation', 'task', 'action', 'result', 'ownership'],
      idealAnswerHint:
        'Use the STAR structure: briefly frame the constraint, highlight your concrete technical or prioritization actions, and close with a measurable outcome and lesson learned.',
    },
    {
      questionText:
        'Describe a situation where you disagreed with a teammate on an architecture or implementation decision.',
      expectedKeyPoints: ['active listening', 'trade-offs', 'data or prototype', 'consensus', 'respect'],
      idealAnswerHint:
        'Focus on objective trade-offs rather than ego: explain how you listened to their view, benchmarked or prototyped alternatives, and aligned the team on a clear decision.',
    },
    {
      questionText:
        'Walk me through your strongest project and explain one design choice you would make differently today.',
      expectedKeyPoints: ['problem statement', 'architecture', 'impact', 'reflection', 'growth'],
      idealAnswerHint:
        'Clearly connect business/user problem -> architecture -> measurable outcome, then show engineering maturity by identifying a concrete scalability or testing improvement.',
    },
    {
      questionText:
        'How do you ramp up quickly on an unfamiliar codebase or technology stack during an internship or new role?',
      expectedKeyPoints: ['documentation', 'tests', 'small PRs', 'targeted questions', 'debugging'],
      idealAnswerHint:
        'Read architecture docs and tests first, run the app locally, trace one end-to-end request, ship a small scoped fix early, and ask well-researched questions.',
    },
    {
      questionText:
        'Why are you targeting this role, and what strengths will help you contribute in your first 90 days?',
      expectedKeyPoints: ['role alignment', 'relevant skills', 'learning mindset', 'team collaboration', '90-day impact'],
      idealAnswerHint:
        'Tie your verified technical strengths and projects directly to the role’s core responsibilities and describe realistic 30/60/90-day onboarding goals.',
    },
  ],
};

function getFallbackQuestion(track: string, index: number): TrackQuestionTemplate {
  const bank = FALLBACK_QUESTION_BANK[track] || FALLBACK_QUESTION_BANK['DSA & Problem Solving'];
  return bank[(index - 1) % bank.length];
}

function evaluateFallbackAnswer(
  answer: string,
  turn: { questionText: string; expectedKeyPoints: string[]; idealAnswerHint: string | null }
) {
  const normalized = answer.toLowerCase();
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const matched = turn.expectedKeyPoints.filter((kp) =>
    kp
      .toLowerCase()
      .split(/\s+/)
      .some((token) => token.length > 2 && normalized.includes(token))
  );
  const missing = turn.expectedKeyPoints.filter((kp) => !matched.includes(kp));

  const depthScore = words >= 65 ? 3.5 : words >= 35 ? 2.5 : words >= 18 ? 1.5 : 0.8;
  const coverageRatio = turn.expectedKeyPoints.length
    ? matched.length / turn.expectedKeyPoints.length
    : 0.5;
  const keyPointScore = coverageRatio * 5.5;
  const structureBonus =
    /example|for instance|trade-off|o\(|complexity|because|first|result/i.test(answer) ? 1.0 : 0.3;

  const score = Math.min(10, Math.max(2, Number((depthScore + keyPointScore + structureBonus).toFixed(1))));

  const strengths: string[] = [];
  if (matched.length > 0) {
    strengths.push(`Addressed key concepts: ${matched.slice(0, 3).join(', ')}.`);
  }
  if (words >= 35) {
    strengths.push('Provided sufficient explanation depth rather than a surface-level answer.');
  }
  if (/o\(|complexity|trade-off|star|result/i.test(answer)) {
    strengths.push('Included structured reasoning or complexity/outcome framing.');
  }
  if (strengths.length === 0) {
    strengths.push('Submitted a direct response attempting the core prompt.');
  }

  const improvements: string[] = [];
  if (missing.length > 0) {
    improvements.push(`Explicitly cover missing key points: ${missing.slice(0, 3).join(', ')}.`);
  }
  if (words < 35) {
    improvements.push('Expand your response with a concrete example, edge cases, or trade-offs.');
  }
  if (!/o\(|complexity|metric|latency|result/i.test(answer)) {
    improvements.push('Quantify time/space complexity or measurable impact to reach placement-ready bar.');
  }

  return {
    score,
    strengths,
    improvements,
    idealAnswerHint:
      turn.idealAnswerHint ||
      `Cover ${turn.expectedKeyPoints.join(', ')} with a concrete example and edge-case trade-offs.`,
  };
}

// 1. Start a new AI Interview Training session & generate Question 1
interviewsRouter.post(
  '/sessions',
  requireAuth,
  validateBody(createInterviewSessionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureInterviewSchema();
      const { track, difficulty, targetRole, focusSkills } = req.body;

      const aiQuestion = await aiService.generateStructuredJson<{
        questionText: string;
        expectedKeyPoints: string[];
        idealAnswerHint: string;
      }>({
        tenantId: req.user!.tenantId,
        systemInstruction:
          'You are a senior technical interviewer designing Question 1 of 5 for an engineering mock interview. Output crisp, practical interview questions.',
        prompt: `Track: ${track}\nDifficulty: ${difficulty}\nTarget Role: ${targetRole}\nFocus Skills: ${focusSkills.join(', ') || 'General'}\nGenerate Question 1, 4-5 expected key points, and a concise 2-sentence ideal answer hint.`,
        responseSchema: {
          type: GeminiSchemaType.OBJECT,
          properties: {
            questionText: { type: GeminiSchemaType.STRING },
            expectedKeyPoints: {
              type: GeminiSchemaType.ARRAY,
              items: { type: GeminiSchemaType.STRING },
            },
            idealAnswerHint: { type: GeminiSchemaType.STRING },
          },
          required: ['questionText', 'expectedKeyPoints', 'idealAnswerHint'],
        },
      });

      const q1 = aiQuestion.data ?? getFallbackQuestion(track, 1);

      const session = await prisma.interviewSession.create({
        data: {
          userId: req.user!.sub,
          tenantId: req.user!.tenantId,
          interviewType: track === 'HR & Behavioral' ? 'BEHAVIORAL' : 'TECHNICAL',
          track,
          difficulty,
          targetRole,
          focusSkills,
          status: 'IN_PROGRESS',
          turns: {
            create: {
              questionIndex: 1,
              questionText: q1.questionText,
              expectedKeyPoints: q1.expectedKeyPoints,
              idealAnswerHint: q1.idealAnswerHint,
            },
          },
        },
        include: {
          turns: { orderBy: { questionIndex: 'asc' } },
        },
      });

      return res.status(201).json({
        data: {
          session,
          currentTurn: session.turns[0],
        },
        meta: {
          totalQuestions: TOTAL_QUESTIONS,
          provider: aiQuestion.provider,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// 2. Submit answer for current turn, get AI rubric evaluation + adaptive next question (or complete at 5)
interviewsRouter.post(
  '/sessions/:id/answer',
  requireAuth,
  validateBody(submitInterviewAnswerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureInterviewSchema();
      const sessionId = String(req.params.id);
      const session = await prisma.interviewSession.findUnique({
        where: { id: sessionId },
        include: { turns: { orderBy: { questionIndex: 'asc' } } },
      });

      if (!session || session.userId !== req.user!.sub) {
        throw new AppError(404, 'Interview session not found');
      }
      if (session.status === 'COMPLETED') {
        throw new AppError(400, 'This interview session is already completed');
      }

      const activeTurn =
        (req.body.turnId
          ? session.turns.find((t) => t.id === req.body.turnId)
          : session.turns.find((t) => !t.candidateAnswer)) ??
        session.turns[session.turns.length - 1];

      if (!activeTurn) {
        throw new AppError(400, 'No active interview question found for this session');
      }

      const isFinalQuestion = activeTurn.questionIndex >= TOTAL_QUESTIONS;
      const track = session.track || 'DSA & Problem Solving';
      const difficulty = session.difficulty || 'Intermediate';

      const aiEval = await aiService.generateStructuredJson<{
        score: number;
        strengths: string[];
        improvements: string[];
        idealAnswerHint: string;
        nextQuestionText?: string;
        nextExpectedKeyPoints?: string[];
        nextIdealAnswerHint?: string;
      }>({
        tenantId: req.user!.tenantId,
        systemInstruction:
          'You are an objective technical/HR interview evaluator. Score the candidate answer from 0 to 10 based on technical accuracy, structure, and key point coverage. Never claim to detect personality from appearance.',
        prompt: `Track: ${track} | Difficulty: ${difficulty} | Role: ${session.targetRole}
Question ${activeTurn.questionIndex} of ${TOTAL_QUESTIONS}: ${activeTurn.questionText}
Expected Key Points: ${activeTurn.expectedKeyPoints.join(', ')}
Candidate Answer: ${req.body.answer}
${isFinalQuestion ? 'This is the final question. Do not generate a next question.' : `Also generate adaptive Question ${activeTurn.questionIndex + 1} probing deeper or targeting any weak area shown in the answer.`}`,
        responseSchema: {
          type: GeminiSchemaType.OBJECT,
          properties: {
            score: { type: GeminiSchemaType.NUMBER },
            strengths: { type: GeminiSchemaType.ARRAY, items: { type: GeminiSchemaType.STRING } },
            improvements: { type: GeminiSchemaType.ARRAY, items: { type: GeminiSchemaType.STRING } },
            idealAnswerHint: { type: GeminiSchemaType.STRING },
            nextQuestionText: { type: GeminiSchemaType.STRING },
            nextExpectedKeyPoints: {
              type: GeminiSchemaType.ARRAY,
              items: { type: GeminiSchemaType.STRING },
            },
            nextIdealAnswerHint: { type: GeminiSchemaType.STRING },
          },
          required: ['score', 'strengths', 'improvements', 'idealAnswerHint'],
        },
      });

      const evaluation = aiEval.data
        ? {
            score: Math.min(10, Math.max(0, Number(aiEval.data.score.toFixed(1)))),
            strengths: aiEval.data.strengths,
            improvements: aiEval.data.improvements,
            idealAnswerHint: aiEval.data.idealAnswerHint,
          }
        : evaluateFallbackAnswer(req.body.answer, activeTurn);

      const evaluatedTurn = await prisma.interviewTurn.update({
        where: { id: activeTurn.id },
        data: {
          candidateAnswer: req.body.answer,
          score: evaluation.score,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
          idealAnswerHint: evaluation.idealAnswerHint,
        },
      });

      let nextTurn = null;
      let updatedSession = session;

      if (!isFinalQuestion) {
        const fallbackNext = getFallbackQuestion(track, activeTurn.questionIndex + 1);
        nextTurn = await prisma.interviewTurn.create({
          data: {
            sessionId: session.id,
            questionIndex: activeTurn.questionIndex + 1,
            questionText: aiEval.data?.nextQuestionText || fallbackNext.questionText,
            expectedKeyPoints:
              aiEval.data?.nextExpectedKeyPoints?.length
                ? aiEval.data.nextExpectedKeyPoints
                : fallbackNext.expectedKeyPoints,
            idealAnswerHint: aiEval.data?.nextIdealAnswerHint || fallbackNext.idealAnswerHint,
          },
        });
      } else {
        const allTurns = await prisma.interviewTurn.findMany({
          where: { sessionId: session.id },
          orderBy: { questionIndex: 'asc' },
        });
        const avgOutOfTen =
          allTurns.reduce((sum, t) => sum + (t.score ?? 0), 0) / Math.max(allTurns.length, 1);
        const overallScore = Math.round(avgOutOfTen * 10);
        const lowestTurns = [...allTurns]
          .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
          .slice(0, 2);

        const summaryFeedback = `Completed ${TOTAL_QUESTIONS} ${track} questions (${difficulty}) with an overall readiness score of ${overallScore}%. Focus revision on: ${lowestTurns
          .map((t) => `Q${t.questionIndex} (${t.improvements[0] || 'deepen core concepts'})`)
          .join('; ')}.`;

        updatedSession = await prisma.interviewSession.update({
          where: { id: session.id },
          data: {
            status: 'COMPLETED',
            overallScore,
            summaryFeedback,
            technicalScore: overallScore,
            communicationScore: Math.min(96, overallScore + 4),
            relevanceScore: overallScore,
            problemSolvingScore: overallScore,
            clarityScore: Math.min(96, overallScore + 2),
            overallFeedback: summaryFeedback,
            completedAt: new Date(),
          },
          include: { turns: { orderBy: { questionIndex: 'asc' } } },
        });

        if (req.user!.role === 'STUDENT') {
          await prisma.studentProfile.updateMany({
            where: { userId: req.user!.sub },
            data: { xpPoints: { increment: 50 } },
          });
        }
      }

      return res.json({
        data: {
          session: updatedSession,
          evaluatedTurn,
          nextTurn,
          isCompleted: isFinalQuestion,
        },
        meta: {
          totalQuestions: TOTAL_QUESTIONS,
          provider: aiEval.provider,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// 3. List interview training sessions & readiness trends (+ department summary for staff)
interviewsRouter.get(
  '/sessions',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureInterviewSchema();
      const sessions = await prisma.interviewSession.findMany({
        where: { userId: req.user!.sub, track: { not: null } },
        include: {
          turns: {
            select: {
              id: true,
              questionIndex: true,
              score: true,
              improvements: true,
              candidateAnswer: true,
            },
            orderBy: { questionIndex: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const completed = sessions.filter((s) => s.status === 'COMPLETED' && s.overallScore !== null);
      const avgScore = completed.length
        ? Math.round(
            completed.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) / completed.length
          )
        : 0;

      const byTrack = INTERVIEW_TRACKS.map((track) => {
        const trackCompleted = completed.filter((s) => s.track === track);
        return {
          track,
          attempts: trackCompleted.length,
          avgScore: trackCompleted.length
            ? Math.round(
                trackCompleted.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) /
                  trackCompleted.length
              )
            : null,
        };
      });

      const weakTopics = Array.from(
        new Set(
          sessions
            .flatMap((s) => s.turns)
            .filter((t) => t.score !== null && t.score < 7)
            .flatMap((t) => t.improvements)
        )
      ).slice(0, 5);

      let departmentSummary = null;
      if (
        ['FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'].includes(
          req.user!.role
        )
      ) {
        const tenantFilter =
          req.user!.role === 'SUPER_ADMIN'
            ? { track: { not: null } }
            : { tenantId: req.user!.tenantId, track: { not: null } };
        const collegeSessions = await prisma.interviewSession.findMany({
          where: tenantFilter,
          select: { status: true, overallScore: true, track: true },
        });
        const collegeCompleted = collegeSessions.filter((s) => s.status === 'COMPLETED');
        departmentSummary = {
          totalSessions: collegeSessions.length,
          completedSessions: collegeCompleted.length,
          avgReadinessScore: collegeCompleted.length
            ? Math.round(
                collegeCompleted.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) /
                  collegeCompleted.length
              )
            : 0,
        };
      }

      return res.json({
        data: {
          sessions,
          analytics: {
            totalSessions: sessions.length,
            completedSessions: completed.length,
            avgReadinessScore: avgScore,
            byTrack,
            weakTopics,
          },
          departmentSummary,
        },
        meta: {
          count: sessions.length,
          totalQuestionsPerSession: TOTAL_QUESTIONS,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// 4. Retrieve full transcript, rubric breakdown, and improvement action plan
interviewsRouter.get(
  '/sessions/:id',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureInterviewSchema();
      const session = await prisma.interviewSession.findUnique({
        where: { id: String(req.params.id) },
        include: {
          turns: { orderBy: { questionIndex: 'asc' } },
        },
      });

      if (!session) {
        throw new AppError(404, 'Interview session not found');
      }

      const isOwner = session.userId === req.user!.sub;
      const isAuthorizedStaff =
        ['FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'].includes(
          req.user!.role
        ) &&
        (req.user!.role === 'SUPER_ADMIN' || session.tenantId === req.user!.tenantId);

      if (!isOwner && !isAuthorizedStaff) {
        throw new AppError(403, 'You do not have access to this interview session');
      }

      const weakTopics = session.turns
        .filter((t) => t.score !== null && t.score < 7)
        .map((t) => ({
          questionIndex: t.questionIndex,
          score: t.score,
          improvements: t.improvements,
        }));

      const actionPlan =
        weakTopics.length > 0
          ? weakTopics.flatMap((w) => w.improvements).slice(0, 4)
          : ['Great consistency across all questions. Try advancing to the next difficulty tier.'];

      return res.json({
        data: {
          session,
          weakTopics,
          actionPlan,
        },
        meta: {
          totalQuestions: TOTAL_QUESTIONS,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);
