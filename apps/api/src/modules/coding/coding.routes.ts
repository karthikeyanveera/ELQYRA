import { Router, Request, Response, NextFunction } from 'express';
import { codingSubmitSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';
import { runCodeInSandbox, TestCaseSpec } from './sandboxExecutor';

export const codingRouter = Router();

codingRouter.get('/problems', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const difficulty = req.query.difficulty as string | undefined;
    const topic = req.query.topic as string | undefined;

    const problems = await prisma.codingProblem.findMany({
      where: {
        ...(difficulty && difficulty !== 'ALL' ? { difficulty: difficulty as any } : {}),
        ...(topic && topic !== 'ALL' ? { topic } : {}),
      },
      select: {
        id: true,
        title: true,
        slug: true,
        difficulty: true,
        topic: true,
        companyTags: true,
        isDaily: true,
        xpReward: true,
        submissions: {
          where: { userId: req.user!.sub },
          select: { verdict: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: [{ isDaily: 'desc' }, { createdAt: 'asc' }],
    });
    return res.json({ problems });
  } catch (err) {
    return next(err);
  }
});

codingRouter.get('/problems/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const problem = await prisma.codingProblem.findUnique({
      where: { id: String(req.params.id) },
    });
    if (!problem) throw new AppError(404, 'Coding problem not found');

    const allCases = (problem.testCases as unknown as TestCaseSpec[]) || [];
    const sampleCases = allCases.filter((t) => !t.isHidden);

    const history = await prisma.codingSubmission.findMany({
      where: { problemId: problem.id, userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return res.json({
      problem: {
        ...problem,
        testCases: sampleCases,
        totalTestCases: allCases.length,
      },
      history,
    });
  } catch (err) {
    return next(err);
  }
});

codingRouter.post(
  '/submit',
  requireAuth,
  validateBody(codingSubmitSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { problemId, language, sourceCode } = req.body;
      const problem = await prisma.codingProblem.findUnique({ where: { id: problemId } });
      if (!problem) throw new AppError(404, 'Coding problem not found');

      const testCases = (problem.testCases as unknown as TestCaseSpec[]) || [];
      const result = await runCodeInSandbox(language, sourceCode, testCases);

      const priorAccepted = await prisma.codingSubmission.findFirst({
        where: { userId: req.user!.sub, problemId, verdict: 'ACCEPTED' },
      });

      const submission = await prisma.codingSubmission.create({
        data: {
          userId: req.user!.sub,
          tenantId: req.user!.tenantId,
          problemId,
          language,
          sourceCode,
          verdict: result.verdict,
          passedCount: result.passedCount,
          totalCount: result.totalCount,
          runtimeMs: result.runtimeMs,
          memoryKb: result.memoryKb,
          stdout: result.stdout,
          stderr: result.stderr,
        },
      });

      // Award meaningful XP only on first ACCEPTED solution for this problem
      let xpAwarded = 0;
      if (result.verdict === 'ACCEPTED' && !priorAccepted && req.user!.role === 'STUDENT') {
        xpAwarded = problem.xpReward;
        await prisma.studentProfile.updateMany({
          where: { userId: req.user!.sub },
          data: {
            xpPoints: { increment: xpAwarded },
            codingStreak: { increment: 1 },
            lastActiveDate: new Date(),
          },
        });
      }

      return res.status(201).json({
        submission,
        execution: result,
        xpAwarded,
      });
    } catch (err) {
      return next(err);
    }
  }
);

codingRouter.get('/leaderboard', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const scope = (req.query.scope as string) || 'COLLEGE';
    const whereClause =
      scope === 'INTER_COLLEGE' || !req.user!.tenantId
        ? {}
        : { tenantId: req.user!.tenantId };

    const leaders = await prisma.studentProfile.findMany({
      where: whereClause,
      orderBy: [{ xpPoints: 'desc' }, { codingStreak: 'desc' }],
      take: 25,
      include: {
        user: {
          select: {
            fullName: true,
            department: { select: { code: true } },
            tenant: { select: { name: true, code: true } },
          },
        },
      },
    });
    return res.json({ leaders });
  } catch (err) {
    return next(err);
  }
});
