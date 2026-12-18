import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { courseCreateSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';

export const lmsRouter = Router();

lmsRouter.get('/courses', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = (req.query.q as string | undefined)?.trim();
    const category = req.query.category as string | undefined;
    const difficulty = req.query.difficulty as string | undefined;

    const courses = await prisma.course.findMany({
      where: {
        isPublished: true,
        OR: [
          { isGlobal: true },
          ...(req.user!.tenantId ? [{ tenantId: req.user!.tenantId }] : []),
        ],
        ...(category && category !== 'ALL' ? { category } : {}),
        ...(difficulty && difficulty !== 'ALL' ? { difficulty: difficulty as any } : {}),
        ...(q
          ? {
              AND: [
                {
                  OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { description: { contains: q, mode: 'insensitive' } },
                  ],
                },
              ],
            }
          : {}),
      },
      include: {
        instructor: { select: { fullName: true } },
        lessons: { orderBy: { orderIndex: 'asc' }, select: { id: true, title: true, contentType: true, durationMinutes: true, orderIndex: true } },
        enrollments: {
          where: { userId: req.user!.sub },
          select: { id: true, progressPct: true, completedLessons: true, isBookmarked: true, rating: true, completedAt: true },
        },
        _count: { select: { enrollments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ courses });
  } catch (err) {
    return next(err);
  }
});

lmsRouter.get('/courses/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: String(req.params.id) },
      include: {
        instructor: { select: { fullName: true } },
        lessons: { orderBy: { orderIndex: 'asc' } },
        enrollments: { where: { userId: req.user!.sub } },
      },
    });
    if (!course) throw new AppError(404, 'Course not found');
    if (!course.isGlobal && course.tenantId && req.user!.role !== 'SUPER_ADMIN' && course.tenantId !== req.user!.tenantId) {
      throw new AppError(403, 'Cross-college course access denied');
    }
    return res.json({ course });
  } catch (err) {
    return next(err);
  }
});

lmsRouter.post(
  '/courses',
  requireAuth,
  requireRoles('FACULTY', 'HOD', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(courseCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const slug =
        data.slug ||
        `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomBytes(3).toString('hex')}`;

      const course = await prisma.course.create({
        data: {
          tenantId: req.user!.tenantId,
          departmentId: req.user!.departmentId,
          instructorId: req.user!.sub,
          title: data.title,
          slug,
          category: data.category,
          difficulty: data.difficulty,
          description: data.description,
          estimatedHours: data.estimatedHours,
          isPublished: data.isPublished,
          lessons: {
            create: data.lessons.map((l: any, idx: number) => ({
              title: l.title,
              contentType: l.contentType,
              contentMarkdown: l.contentMarkdown,
              durationMinutes: l.durationMinutes,
              orderIndex: l.orderIndex ?? idx,
            })),
          },
        },
        include: { lessons: true },
      });

      return res.status(201).json({ course });
    } catch (err) {
      return next(err);
    }
  }
);

lmsRouter.post('/courses/:id/enroll', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = String(req.params.id);
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new AppError(404, 'Course not found');

    const enrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: req.user!.sub, courseId } },
      update: {},
      create: { userId: req.user!.sub, courseId },
    });
    return res.status(201).json({ enrollment });
  } catch (err) {
    return next(err);
  }
});

lmsRouter.post(
  '/courses/:id/bookmark',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.id);
      const existing = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: req.user!.sub, courseId } },
      });
      const enrollment = existing
        ? await prisma.enrollment.update({
            where: { id: existing.id },
            data: { isBookmarked: !existing.isBookmarked },
          })
        : await prisma.enrollment.create({
            data: { userId: req.user!.sub, courseId, isBookmarked: true },
          });
      return res.json({ enrollment });
    } catch (err) {
      return next(err);
    }
  }
);

lmsRouter.post(
  '/courses/:id/lessons/:lessonId/complete',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.id);
      const lessonId = String(req.params.lessonId);
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: { lessons: true },
      });
      if (!course) throw new AppError(404, 'Course not found');

      const enrollment = await prisma.enrollment.upsert({
        where: { userId_courseId: { userId: req.user!.sub, courseId } },
        update: {},
        create: { userId: req.user!.sub, courseId },
      });

      const alreadyCompleted = enrollment.completedLessons.includes(lessonId);
      const updatedLessons = alreadyCompleted
        ? enrollment.completedLessons
        : [...enrollment.completedLessons, lessonId];

      const totalLessons = Math.max(course.lessons.length, 1);
      const progressPct = Math.min(100, Math.round((updatedLessons.length / totalLessons) * 100));
      const completedNow = progressPct === 100 && !enrollment.completedAt;

      const updated = await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          completedLessons: updatedLessons,
          progressPct,
          completedAt: completedNow ? new Date() : enrollment.completedAt,
        },
      });

      // Award meaningful XP only on newly completed lesson
      if (!alreadyCompleted && req.user!.role === 'STUDENT') {
        await prisma.studentProfile.updateMany({
          where: { userId: req.user!.sub },
          data: {
            xpPoints: { increment: completedNow ? 60 : 20 },
          },
        });
      }

      let certificate = null;
      if (completedNow) {
        certificate = await prisma.certificate.create({
          data: {
            userId: req.user!.sub,
            tenantId: req.user!.tenantId,
            title: `${course.title} — Completion Certificate`,
            issuer: 'ELQYRA Academic Engine',
            certType: 'COURSE',
            verificationCode: `ELQ-CRS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
            metadata: { courseId: course.id, category: course.category },
          },
        });
      }

      return res.json({ enrollment: updated, certificate });
    } catch (err) {
      return next(err);
    }
  }
);

lmsRouter.post(
  '/courses/:id/rate',
  requireAuth,
  validateBody(z.object({ rating: z.number().int().min(1).max(5) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.id);
      const enrollment = await prisma.enrollment.upsert({
        where: { userId_courseId: { userId: req.user!.sub, courseId } },
        update: { rating: req.body.rating },
        create: { userId: req.user!.sub, courseId, rating: req.body.rating },
      });
      const ratings = await prisma.enrollment.findMany({
        where: { courseId, rating: { not: null } },
        select: { rating: true },
      });
      const avg =
        ratings.reduce((acc, r) => acc + (r.rating ?? 0), 0) / Math.max(ratings.length, 1);
      await prisma.course.update({
        where: { id: courseId },
        data: { ratingAvg: Number(avg.toFixed(2)), ratingCount: ratings.length },
      });
      return res.json({ enrollment, ratingAvg: Number(avg.toFixed(2)) });
    } catch (err) {
      return next(err);
    }
  }
);
