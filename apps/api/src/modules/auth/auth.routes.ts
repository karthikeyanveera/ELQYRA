import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  RoleName,
} from '@elqyra/shared';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { validateBody } from '../../middleware/validate';
import { requireAuth, signAccessToken, signRefreshToken } from '../../middleware/auth';
import { AppError } from '../../middleware/errorHandler';
import { recordAuditLog } from '../../middleware/auditLog';

export const authRouter = Router();

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function issueSessionTokens(user: {
  id: string;
  email: string;
  role: string;
  tenantId: string | null;
  departmentId: string | null;
  fullName: string;
}) {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role as RoleName,
    tenantId: user.tenantId,
    departmentId: user.departmentId,
    fullName: user.fullName,
  });

  const refreshToken = signRefreshToken(user.id);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken };
}

authRouter.post(
  '/register',
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
      if (existing) {
        throw new AppError(409, 'An account with this email already exists');
      }

      // Prevent self-registration as privileged roles
      if (['SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL'].includes(data.role)) {
        throw new AppError(403, 'Privileged roles must be provisioned by an administrator');
      }

      let tenantId: string | null = null;
      let departmentId: string | null = null;

      if (data.role !== 'COMPANY_RECRUITER') {
        if (!data.collegeCode) {
          throw new AppError(400, 'College code is required for college users');
        }
        const tenant = await prisma.tenant.findUnique({
          where: { code: data.collegeCode.toUpperCase() },
        });
        if (!tenant || !tenant.isActive) {
          throw new AppError(404, 'Active college not found for provided code');
        }
        tenantId = tenant.id;

        if (data.departmentCode) {
          const dept = await prisma.department.findFirst({
            where: { tenantId: tenant.id, code: data.departmentCode.toUpperCase() },
          });
          if (dept) departmentId = dept.id;
        }
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      const emailVerifyToken = crypto.randomBytes(24).toString('hex');

      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            email: data.email.toLowerCase(),
            passwordHash,
            fullName: data.fullName,
            role: data.role,
            tenantId,
            departmentId,
            emailVerifyToken,
          },
        });

        if (data.role === 'STUDENT' && tenantId) {
          await tx.studentProfile.create({
            data: {
              userId: created.id,
              tenantId,
              rollNumber: data.rollNumber || `ELQ-${Date.now().toString().slice(-6)}`,
              graduationYear: data.graduationYear || new Date().getFullYear() + 1,
              xpPoints: 50,
              level: 1,
              placementReadiness: 48,
              profileCompleteness: 60,
            },
          });
        } else if (data.role === 'ALUMNI' && tenantId) {
          await tx.alumniProfile.create({
            data: {
              userId: created.id,
              tenantId,
              graduationYear: data.graduationYear || new Date().getFullYear() - 2,
              currentCompany: data.companyName || 'Tech Partner',
              currentRole: 'Software Engineer',
            },
          });
        } else if (data.role === 'COMPANY_RECRUITER') {
          const companyName = data.companyName || 'Partner Tech Corp';
          const slug = `${companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomBytes(3).toString('hex')}`;
          const company = await tx.company.create({
            data: {
              name: companyName,
              slug,
              industry: 'Software & Technology',
              headquarters: 'Bengaluru, India',
              description: `${companyName} talent acquisition partner on ELQYRA.`,
              isVerified: false,
            },
          });
          await tx.companyRecruiterProfile.create({
            data: {
              userId: created.id,
              companyId: company.id,
              isVerified: false,
            },
          });
        }

        await tx.notificationPreference.create({
          data: { userId: created.id },
        });

        return created;
      });

      const tokens = await issueSessionTokens(user);
      await recordAuditLog({
        req,
        tenantId: user.tenantId,
        userId: user.id,
        action: 'USER_REGISTERED',
        resource: 'User',
        resourceId: user.id,
      });

      return res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          tenantId: user.tenantId,
          departmentId: user.departmentId,
          isEmailVerified: user.isEmailVerified,
        },
        emailVerificationTokenPreview: env.NODE_ENV !== 'production' ? emailVerifyToken : undefined,
        ...tokens,
      });
    } catch (err) {
      return next(err);
    }
  }
);

authRouter.post(
  '/login',
  validateBody(loginSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, collegeCode } = req.body;
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: {
          tenant: {
            select: { id: true, name: true, code: true, primaryColor: true, accentColor: true, features: true },
          },
          department: { select: { id: true, name: true, code: true } },
        },
      });

      if (!user || !user.isActive) {
        throw new AppError(401, 'Invalid email or password');
      }

      if (collegeCode && user.tenant?.code !== collegeCode.toUpperCase()) {
        throw new AppError(401, 'User does not belong to the specified college');
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new AppError(401, 'Invalid email or password');
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      const tokens = await issueSessionTokens(user);
      await recordAuditLog({
        req,
        tenantId: user.tenantId,
        userId: user.id,
        action: 'USER_LOGIN',
        resource: 'Auth',
        resourceId: user.id,
      });

      return res.json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          tenantId: user.tenantId,
          departmentId: user.departmentId,
          language: user.language,
          isEmailVerified: user.isEmailVerified,
          isDemo: user.isDemo,
          tenant: user.tenant,
          department: user.department,
        },
        ...tokens,
      });
    } catch (err) {
      return next(err);
    }
  }
);

authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!refreshToken) {
      throw new AppError(401, 'Refresh token required');
    }

    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { sub: string };
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
    });

    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      throw new AppError(401, 'Refresh token invalid or expired');
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
    if (!user || !user.isActive) {
      throw new AppError(401, 'User account inactive');
    }

    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revoked: true },
    });

    const tokens = await issueSessionTokens(user);
    return res.json(tokens);
  } catch (err) {
    return next(err instanceof AppError ? err : new AppError(401, 'Invalid refresh token'));
  }
});

authRouter.post('/logout', async (req: Request, res: Response) => {
  const refreshToken = req.body?.refreshToken || req.cookies?.refreshToken;
  if (refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken) },
      data: { revoked: true },
    });
  }
  return res.json({ message: 'Logged out successfully' });
});

authRouter.post('/verify-email', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = String(req.body?.token || '');
    if (!token) throw new AppError(400, 'Verification token is required');
    const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
    if (!user) throw new AppError(400, 'Invalid or expired verification token');

    await prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, emailVerifyToken: null },
    });
    return res.json({ message: 'Email verified successfully' });
  } catch (err) {
    return next(err);
  }
});

authRouter.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  async (req: Request, res: Response) => {
    const email = req.body.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    let resetTokenPreview: string | undefined;
    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken: hashToken(rawToken),
          resetTokenExp: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
      if (env.NODE_ENV !== 'production') {
        resetTokenPreview = rawToken;
      }
    }
    return res.json({
      message: 'If an account exists for this email, password reset instructions have been issued.',
      resetTokenPreview,
    });
  }
);

authRouter.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token, password } = req.body;
      const user = await prisma.user.findFirst({
        where: {
          resetToken: hashToken(token),
          resetTokenExp: { gt: new Date() },
        },
      });
      if (!user) {
        throw new AppError(400, 'Reset token is invalid or expired');
      }

      const passwordHash = await bcrypt.hash(password, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, resetToken: null, resetTokenExp: null },
      });
      return res.json({ message: 'Password updated successfully' });
    } catch (err) {
      return next(err);
    }
  }
);

authRouter.get('/google', (_req: Request, res: Response) => {
  if (!env.GOOGLE_CLIENT_ID) {
    return res.status(501).json({
      error: 'Google OAuth not configured',
      message:
        'Google OAuth is not configured on this instance. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
    });
  }
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: env.GOOGLE_CALLBACK_URL,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
  });
  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

authRouter.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        tenantId: true,
        departmentId: true,
        language: true,
        isEmailVerified: true,
        isDemo: true,
        avatarUrl: true,
        phone: true,
        tenant: true,
        department: true,
        studentProfile: {
          include: {
            studentSkills: { include: { skill: true } },
            academicRecords: true,
          },
        },
        facultyProfile: true,
        alumniProfile: true,
        recruiterProfile: { include: { company: true } },
      },
    });
    if (!user) throw new AppError(404, 'User not found');
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});
