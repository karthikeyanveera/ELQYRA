import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { assessmentCreateSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';

export const assessmentsRouter = Router();

assessmentsRouter.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessments = await prisma.assessment.findMany({
      where: {
        isPublished: true,
        ...(req.user!.tenantId ? { tenantId: req.user!.tenantId } : {}),
      },
      include: {
        department: { select: { code: true, name: true } },
        _count: { select: { questions: true, submissions: true } },
        submissions: {
          where: { userId: req.user!.sub },
          orderBy: { submittedAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ assessments });
  } catch (err) {
    return next(err);
  }
});

assessmentsRouter.post(
  '/',
  requireAuth,
  requireRoles('FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(assessmentCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const assessment = await prisma.assessment.create({
        data: {
          tenantId: req.user!.tenantId,
          departmentId: data.departmentId ?? req.user!.departmentId,
          createdByUserId: req.user!.sub,
          title: data.title,
          category: data.category,
          durationMinutes: data.durationMinutes,
          negativeMarking: data.negativeMarking,
          randomizeQuestions: data.randomizeQuestions,
          proctoringEnabled: data.proctoringEnabled,
          questions: {
            create: data.questions.map((q: any) => ({
              prompt: q.prompt,
              questionType: q.questionType,
              topic: q.topic,
              difficulty: q.difficulty,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              marks: q.marks,
            })),
          },
        },
        include: { questions: true },
      });
      return res.status(201).json({ assessment });
    } catch (err) {
      return next(err);
    }
  }
);

assessmentsRouter.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where: { id: String(req.params.id) },
      include: {
        questions: {
          select: {
            id: true,
            prompt: true,
            questionType: true,
            topic: true,
            difficulty: true,
            options: true,
            marks: true,
          },
        },
      },
    });
    if (!assessment) throw new AppError(404, 'Assessment not found');
    if (
      assessment.tenantId &&
      req.user!.role !== 'SUPER_ADMIN' &&
      assessment.tenantId !== req.user!.tenantId
    ) {
      throw new AppError(403, 'Cross-college assessment access denied');
    }

    const questions = [...assessment.questions];
    if (assessment.randomizeQuestions) {
      questions.sort(() => Math.random() - 0.5);
    }
    return res.json({ assessment: { ...assessment, questions } });
  } catch (err) {
    return next(err);
  }
});

assessmentsRouter.post(
  '/:id/submit',
  requireAuth,
  validateBody(
    z.object({
      answers: z.record(z.string()),
      timeSpentSec: z.number().int().min(0).default(0),
      proctorWarnings: z.number().int().min(0).default(0),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const assessment = await prisma.assessment.findUnique({
        where: { id: String(req.params.id) },
        include: { questions: true },
      });
      if (!assessment) throw new AppError(404, 'Assessment not found');

      let score = 0;
      let maxScore = 0;
      const topicStats: Record<string, { earned: number; max: number; correct: number; total: number }> = {};
      const detailedReview: Array<{
        questionId: string;
        prompt: string;
        topic: string;
        selected: string | null;
        correctAnswer: string;
        isCorrect: boolean;
        explanation: string | null;
      }> = [];

      for (const q of assessment.questions) {
        maxScore += q.marks;
        if (!topicStats[q.topic]) {
          topicStats[q.topic] = { earned: 0, max: 0, correct: 0, total: 0 };
        }
        topicStats[q.topic].max += q.marks;
        topicStats[q.topic].total += 1;

        const selected = req.body.answers[q.id] ?? null;
        const isCorrect = selected === q.correctAnswer;
        if (isCorrect) {
          score += q.marks;
          topicStats[q.topic].earned += q.marks;
          topicStats[q.topic].correct += 1;
        } else if (selected !== null && assessment.negativeMarking > 0) {
          score -= assessment.negativeMarking;
          topicStats[q.topic].earned -= assessment.negativeMarking;
        }

        detailedReview.push({
          questionId: q.id,
          prompt: q.prompt,
          topic: q.topic,
          selected,
          correctAnswer: q.correctAnswer,
          isCorrect,
          explanation: q.explanation,
        });
      }

      score = Math.max(0, Number(score.toFixed(2)));
      const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

      const weakAreas = Object.entries(topicStats)
        .filter(([, s]) => s.correct / Math.max(s.total, 1) < 0.6)
        .map(([topic]) => topic);

      const submission = await prisma.assessmentSubmission.create({
        data: {
          assessmentId: assessment.id,
          userId: req.user!.sub,
          tenantId: req.user!.tenantId,
          answers: req.body.answers,
          score,
          maxScore,
          percentage,
          topicBreakdown: { topics: topicStats, weakAreas },
          proctorWarnings: req.body.proctorWarnings,
          timeSpentSec: req.body.timeSpentSec,
        },
      });

      if (req.user!.role === 'STUDENT' && percentage >= 50) {
        await prisma.studentProfile.updateMany({
          where: { userId: req.user!.sub },
          data: { xpPoints: { increment: 35 } },
        });
      }

      return res.status(201).json({ submission, detailedReview, weakAreas });
    } catch (err) {
      return next(err);
    }
  }
);
