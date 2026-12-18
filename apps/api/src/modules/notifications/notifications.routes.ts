import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';

export const notificationsRouter = Router();

notificationsRouter.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user!.sub, isRead: false },
    });
    const preferences = await prisma.notificationPreference.findUnique({
      where: { userId: req.user!.sub },
    });
    return res.json({ notifications, unreadCount, preferences });
  } catch (err) {
    return next(err);
  }
});

notificationsRouter.patch('/:id/read', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.notification.updateMany({
      where: { id: String(req.params.id), userId: req.user!.sub },
      data: { isRead: true },
    });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

notificationsRouter.post('/read-all', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.sub, isRead: false },
      data: { isRead: true },
    });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

notificationsRouter.patch(
  '/preferences',
  requireAuth,
  validateBody(
    z.object({
      emailEnabled: z.boolean().optional(),
      pushEnabled: z.boolean().optional(),
      placementAlerts: z.boolean().optional(),
      assessmentAlerts: z.boolean().optional(),
      learningReminders: z.boolean().optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const pref = await prisma.notificationPreference.upsert({
        where: { userId: req.user!.sub },
        update: req.body,
        create: { userId: req.user!.sub, ...req.body },
      });
      return res.json({ preferences: pref });
    } catch (err) {
      return next(err);
    }
  }
);
