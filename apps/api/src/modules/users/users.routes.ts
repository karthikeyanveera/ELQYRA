import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ROLES, profileUpdateSchema } from '@elqyra/shared';
import { prisma, withTenantContext } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';
import { recordAuditLog } from '../../middleware/auditLog';

export const usersRouter = Router();

// Tenant-isolated user directory
usersRouter.get(
  '/',
  requireAuth,
  requireRoles('SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'PLACEMENT_OFFICER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const roleFilter = req.query.role as string | undefined;
      const departmentId = req.query.departmentId as string | undefined;
      const queryTenantId = req.query.tenantId as string | undefined;

      // Enforce strict tenant isolation for non-Super Admin
      const effectiveTenantId =
        req.user!.role === 'SUPER_ADMIN' ? queryTenantId || undefined : req.user!.tenantId!;

      if (req.user!.role !== 'SUPER_ADMIN' && queryTenantId && queryTenantId !== req.user!.tenantId) {
        throw new AppError(403, 'Cross-college data access denied');
      }

      const users = await withTenantContext(req.user!.tenantId, req.user!.role, async (tx) => {
        return tx.user.findMany({
          where: {
            ...(effectiveTenantId ? { tenantId: effectiveTenantId } : {}),
            ...(roleFilter ? { role: roleFilter as any } : {}),
            ...(departmentId ? { departmentId } : {}),
          },
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            tenantId: true,
            departmentId: true,
            isActive: true,
            isEmailVerified: true,
            isDemo: true,
            createdAt: true,
            department: { select: { name: true, code: true } },
            studentProfile: {
              select: {
                rollNumber: true,
                graduationYear: true,
                cgpa: true,
                activeBacklogs: true,
                xpPoints: true,
                placementReadiness: true,
                codingStreak: true,
              },
            },
            facultyProfile: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 200,
        });
      });

      return res.json({ users });
    } catch (err) {
      return next(err);
    }
  }
);

// Provision user inside tenant
usersRouter.post(
  '/',
  requireAuth,
  requireRoles('SUPER_ADMIN', 'COLLEGE_ADMIN'),
  validateBody(
    z.object({
      email: z.string().email(),
      fullName: z.string().min(2).max(120),
      password: z.string().min(8).max(128),
      role: z.enum(ROLES),
      departmentId: z.string().uuid().optional().nullable(),
      rollNumber: z.string().optional(),
      graduationYear: z.number().int().optional(),
      designation: z.string().optional(),
      tenantId: z.string().uuid().optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      if (data.role === 'SUPER_ADMIN' && req.user!.role !== 'SUPER_ADMIN') {
        throw new AppError(403, 'Only Super Admin can provision another Super Admin');
      }
      const tenantId =
        req.user!.role === 'SUPER_ADMIN' && data.tenantId ? data.tenantId : req.user!.tenantId;

      if (!tenantId && data.role !== 'SUPER_ADMIN' && data.role !== 'COMPANY_RECRUITER') {
        throw new AppError(400, 'Tenant ID is required');
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      const user = await prisma.$transaction(async (tx) => {
        const created = await tx.user.create({
          data: {
            email: data.email.toLowerCase(),
            fullName: data.fullName,
            passwordHash,
            role: data.role,
            tenantId,
            departmentId: data.departmentId ?? null,
            isEmailVerified: true,
          },
        });

        if (data.role === 'STUDENT' && tenantId) {
          await tx.studentProfile.create({
            data: {
              userId: created.id,
              tenantId,
              rollNumber: data.rollNumber || `ELQ-${Date.now().toString().slice(-6)}`,
              graduationYear: data.graduationYear || 2027,
            },
          });
        } else if (['FACULTY', 'HOD', 'PRINCIPAL'].includes(data.role) && tenantId) {
          await tx.facultyProfile.create({
            data: {
              userId: created.id,
              tenantId,
              designation: data.designation || data.role,
              employeeCode: `FAC-${Date.now().toString().slice(-5)}`,
            },
          });
        }

        return created;
      });

      await recordAuditLog({
        req,
        tenantId,
        action: 'USER_PROVISIONED',
        resource: 'User',
        resourceId: user.id,
        metadata: { role: user.role },
      });

      return res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          tenantId: user.tenantId,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Update own profile (allows students to correct inaccurate academic/career profile info)
usersRouter.patch(
  '/me/profile',
  requireAuth,
  validateBody(profileUpdateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        fullName,
        language,
        phone,
        targetRole,
        careerInterests,
        dailyGoalMinutes,
        githubUsername,
        linkedinUrl,
        bio,
        cgpa,
        activeBacklogs,
      } = req.body;

      await prisma.user.update({
        where: { id: req.user!.sub },
        data: {
          ...(fullName ? { fullName } : {}),
          ...(language ? { language } : {}),
          ...(phone !== undefined ? { phone } : {}),
        },
      });

      if (req.user!.role === 'STUDENT') {
        const academicModified = cgpa !== undefined || activeBacklogs !== undefined;
        await prisma.studentProfile.update({
          where: { userId: req.user!.sub },
          data: {
            ...(targetRole !== undefined ? { targetRole } : {}),
            ...(careerInterests !== undefined ? { careerInterests } : {}),
            ...(dailyGoalMinutes !== undefined ? { dailyGoalMinutes } : {}),
            ...(githubUsername !== undefined ? { githubUsername } : {}),
            ...(linkedinUrl !== undefined ? { linkedinUrl } : {}),
            ...(bio !== undefined ? { bio } : {}),
            ...(cgpa !== undefined ? { cgpa } : {}),
            ...(activeBacklogs !== undefined ? { activeBacklogs } : {}),
            // If student self-corrects academic metrics, mark for verification transparency
            ...(academicModified ? { academicVerified: false } : {}),
            profileCompleteness: 92,
          },
        });
      }

      return res.json({ message: 'Profile updated successfully' });
    } catch (err) {
      return next(err);
    }
  }
);

usersRouter.get(
  '/audit-logs',
  requireAuth,
  requireRoles('SUPER_ADMIN', 'COLLEGE_ADMIN', 'PRINCIPAL'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const logs = await prisma.auditLog.findMany({
        where: req.user!.role === 'SUPER_ADMIN' ? {} : { tenantId: req.user!.tenantId! },
        include: {
          user: { select: { fullName: true, email: true, role: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });
      return res.json({ logs });
    } catch (err) {
      return next(err);
    }
  }
);
