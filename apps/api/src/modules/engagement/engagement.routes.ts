import { Router, Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import {
  forumPostCreateSchema,
  hackathonRegisterSchema,
  certificateCreateSchema,
} from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';

export const engagementRouter = Router();

// Hackathons
engagementRouter.get('/hackathons', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const hackathons = await prisma.hackathon.findMany({
      where: {
        OR: [
          { scope: 'NATIONAL' },
          { tenantId: null },
          ...(req.user!.tenantId ? [{ tenantId: req.user!.tenantId }] : []),
        ],
      },
      include: {
        teams: {
          select: { id: true, name: true, leaderUserId: true, memberUserIds: true, submissionUrl: true, score: true },
        },
      },
      orderBy: { startsAt: 'asc' },
    });
    return res.json({ hackathons });
  } catch (err) {
    return next(err);
  }
});

engagementRouter.post(
  '/hackathons',
  requireAuth,
  requireRoles('FACULTY', 'HOD', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(
    z.object({
      title: z.string().min(4).max(160),
      theme: z.string().min(3).max(200),
      scope: z.enum(['COLLEGE', 'NATIONAL']).default('COLLEGE'),
      prizePool: z.string().min(2).max(120),
      problemStatements: z.array(z.string()).min(1),
      startsAt: z.string(),
      endsAt: z.string(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const hackathon = await prisma.hackathon.create({
        data: {
          tenantId: req.body.scope === 'NATIONAL' ? null : req.user!.tenantId,
          title: req.body.title,
          theme: req.body.theme,
          scope: req.body.scope,
          prizePool: req.body.prizePool,
          problemStatements: req.body.problemStatements,
          startsAt: new Date(req.body.startsAt),
          endsAt: new Date(req.body.endsAt),
        },
      });
      return res.status(201).json({ hackathon });
    } catch (err) {
      return next(err);
    }
  }
);

engagementRouter.post(
  '/hackathons/:id/register',
  requireAuth,
  validateBody(hackathonRegisterSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const team = await prisma.hackathonTeam.create({
        data: {
          hackathonId: String(req.params.id),
          name: req.body.teamName,
          leaderUserId: req.user!.sub,
          memberUserIds: [req.user!.sub],
          pitchSummary: req.body.pitchSummary,
          submissionUrl: req.body.submissionUrl || null,
        },
      });
      return res.status(201).json({ team });
    } catch (err) {
      return next(err);
    }
  }
);

// Alumni Directory & Mentorship
engagementRouter.get('/alumni', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alumni = await prisma.alumniProfile.findMany({
      where: req.user!.tenantId ? { tenantId: req.user!.tenantId } : {},
      include: {
        user: { select: { id: true, fullName: true, email: true, department: { select: { code: true } } } },
      },
    });
    const mentorships = await prisma.mentorshipRequest.findMany({
      where: {
        OR: [{ menteeId: req.user!.sub }, { mentorId: req.user!.sub }],
      },
      include: {
        mentor: { select: { fullName: true, email: true } },
        mentee: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ alumni, mentorships });
  } catch (err) {
    return next(err);
  }
});

engagementRouter.post(
  '/mentorships',
  requireAuth,
  validateBody(
    z.object({
      mentorId: z.string().uuid(),
      topic: z.string().min(3).max(160),
      message: z.string().min(5).max(1000),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const requestItem = await prisma.mentorshipRequest.create({
        data: {
          mentorId: req.body.mentorId,
          menteeId: req.user!.sub,
          topic: req.body.topic,
          message: req.body.message,
        },
      });
      return res.status(201).json({ mentorship: requestItem });
    } catch (err) {
      return next(err);
    }
  }
);

engagementRouter.patch(
  '/mentorships/:id',
  requireAuth,
  validateBody(z.object({ status: z.enum(['ACCEPTED', 'COMPLETED', 'DECLINED']) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await prisma.mentorshipRequest.updateMany({
        where: { id: String(req.params.id), mentorId: req.user!.sub },
        data: { status: req.body.status },
      });
      return res.json({ updated });
    } catch (err) {
      return next(err);
    }
  }
);

// Community & Doubt-Solving Forum
engagementRouter.get('/forum', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = req.query.category as string | undefined;
    const posts = await prisma.forumPost.findMany({
      where: {
        isFlagged: false,
        ...(req.user!.tenantId ? { OR: [{ tenantId: req.user!.tenantId }, { tenantId: null }] } : {}),
        ...(category && category !== 'ALL' ? { category } : {}),
      },
      include: {
        author: { select: { fullName: true, role: true } },
        replies: {
          include: { author: { select: { fullName: true, role: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
    return res.json({ posts });
  } catch (err) {
    return next(err);
  }
});

engagementRouter.post(
  '/forum',
  requireAuth,
  validateBody(forumPostCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const post = await prisma.forumPost.create({
        data: {
          tenantId: req.user!.tenantId,
          authorId: req.user!.sub,
          category: req.body.category,
          title: req.body.title,
          body: req.body.body,
          tags: req.body.tags,
        },
      });
      return res.status(201).json({ post });
    } catch (err) {
      return next(err);
    }
  }
);

engagementRouter.post(
  '/forum/:id/reply',
  requireAuth,
  validateBody(z.object({ body: z.string().min(2).max(2000) })),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const reply = await prisma.forumReply.create({
        data: {
          postId: String(req.params.id),
          authorId: req.user!.sub,
          body: req.body.body,
        },
      });
      return res.status(201).json({ reply });
    } catch (err) {
      return next(err);
    }
  }
);

// Certificates & Document Vault
engagementRouter.get('/certificates', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { userId: req.user!.sub },
      orderBy: { issuedAt: 'desc' },
    });
    const badges = await prisma.userBadge.findMany({
      where: { userId: req.user!.sub },
      include: { badge: true },
    });
    return res.json({ certificates, badges });
  } catch (err) {
    return next(err);
  }
});

engagementRouter.post(
  '/certificates',
  requireAuth,
  validateBody(certificateCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cert = await prisma.certificate.create({
        data: {
          userId: req.user!.sub,
          tenantId: req.user!.tenantId,
          title: req.body.title,
          issuer: req.body.issuer,
          certType: req.body.certType,
          isPublic: req.body.isPublic,
          verificationCode: `ELQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        },
      });
      return res.status(201).json({ certificate: cert });
    } catch (err) {
      return next(err);
    }
  }
);

// Public Certificate Verification
engagementRouter.get('/certificates/verify/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cert = await prisma.certificate.findUnique({
      where: { verificationCode: String(req.params.code).toUpperCase() },
      include: {
        user: { select: { fullName: true, tenant: { select: { name: true, code: true } } } },
      },
    });
    if (!cert) throw new AppError(404, 'Certificate verification code not found');
    return res.json({ verified: true, certificate: cert });
  } catch (err) {
    return next(err);
  }
});
