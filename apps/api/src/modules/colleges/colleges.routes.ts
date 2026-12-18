import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { collegeOnboardSchema, departmentCreateSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';
import { recordAuditLog } from '../../middleware/auditLog';

export const collegesRouter = Router();

// Public college directory for registration & landing selector
collegesRouter.get('/directory', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const colleges = await prisma.tenant.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        city: true,
        state: true,
        primaryColor: true,
        isDemo: true,
      },
      orderBy: { name: 'asc' },
    });

    const departments = await prisma.department.findMany({
      select: { id: true, tenantId: true, name: true, code: true },
      orderBy: { code: 'asc' },
    });

    const deptsByTenant = new Map<string, Array<{ id: string; name: string; code: string }>>();
    for (const d of departments) {
      const list = deptsByTenant.get(d.tenantId) ?? [];
      list.push({ id: d.id, name: d.name, code: d.code });
      deptsByTenant.set(d.tenantId, list);
    }

    return res.json({
      colleges: colleges.map((c) => ({
        ...c,
        departments: deptsByTenant.get(c.id) ?? [],
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// Super Admin: list all onboarded colleges with usage stats
collegesRouter.get(
  '/',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const tenants = await prisma.tenant.findMany({
        include: {
          subscription: true,
          _count: {
            select: {
              users: true,
              departments: true,
              courses: true,
              assessments: true,
              drives: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ colleges: tenants });
    } catch (err) {
      return next(err);
    }
  }
);

// Super Admin: onboard a new college tenant with departments, academic year & College Admin
collegesRouter.post(
  '/onboard',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(collegeOnboardSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      const existingCode = await prisma.tenant.findUnique({ where: { code: data.code } });
      if (existingCode) throw new AppError(409, 'College code already exists');

      const existingAdmin = await prisma.user.findUnique({
        where: { email: data.adminEmail.toLowerCase() },
      });
      if (existingAdmin) throw new AppError(409, 'Admin email is already in use');

      const adminPasswordHash = await bcrypt.hash(data.adminPassword, 10);

      const result = await prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: data.name,
            code: data.code,
            domain: data.domain,
            city: data.city,
            state: data.state,
            country: data.country,
            primaryColor: data.primaryColor,
            planTier: data.planTier,
          },
        });

        await tx.subscription.create({
          data: {
            tenantId: tenant.id,
            planTier: data.planTier,
            status: 'ACTIVE',
            maxStudents: data.planTier === 'ENTERPRISE' ? 10000 : data.planTier === 'GROWTH' ? 3000 : 1000,
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });

        await tx.academicYear.create({
          data: {
            tenantId: tenant.id,
            label: '2026-2027',
            startDate: new Date('2026-07-01'),
            endDate: new Date('2027-05-31'),
            isCurrent: true,
          },
        });

        for (const dept of data.departments) {
          await tx.department.create({
            data: {
              tenantId: tenant.id,
              name: dept.name,
              code: dept.code.toUpperCase(),
            },
          });
        }

        const adminUser = await tx.user.create({
          data: {
            tenantId: tenant.id,
            email: data.adminEmail.toLowerCase(),
            passwordHash: adminPasswordHash,
            fullName: data.adminName,
            role: 'COLLEGE_ADMIN',
            isEmailVerified: true,
          },
        });

        return { tenant, adminUser };
      });

      await recordAuditLog({
        req,
        tenantId: result.tenant.id,
        action: 'COLLEGE_ONBOARDED',
        resource: 'Tenant',
        resourceId: result.tenant.id,
        metadata: { code: result.tenant.code, planTier: result.tenant.planTier },
      });

      return res.status(201).json({
        college: result.tenant,
        admin: {
          id: result.adminUser.id,
          email: result.adminUser.email,
          fullName: result.adminUser.fullName,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Current tenant configuration
collegesRouter.get('/current', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user!.tenantId) {
      return res.json({ college: null });
    }
    const college = await prisma.tenant.findUnique({
      where: { id: req.user!.tenantId },
      include: {
        departments: { orderBy: { code: 'asc' } },
        academicYears: { orderBy: { label: 'desc' } },
        subscription: true,
      },
    });
    return res.json({ college });
  } catch (err) {
    return next(err);
  }
});

collegesRouter.patch(
  '/current',
  requireAuth,
  requireRoles('COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(
    z.object({
      name: z.string().min(3).max(160).optional(),
      primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
      features: z.record(z.boolean()).optional(),
      config: z.record(z.unknown()).optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = req.user!.tenantId;
      if (!tenantId) throw new AppError(400, 'No tenant context');

      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: req.body,
      });

      await recordAuditLog({
        req,
        tenantId,
        action: 'COLLEGE_CONFIG_UPDATED',
        resource: 'Tenant',
        resourceId: tenantId,
      });

      return res.json({ college: updated });
    } catch (err) {
      return next(err);
    }
  }
);

collegesRouter.post(
  '/departments',
  requireAuth,
  requireRoles('COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(departmentCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId =
        req.user!.role === 'SUPER_ADMIN' && req.body.tenantId
          ? req.body.tenantId
          : req.user!.tenantId;
      if (!tenantId) throw new AppError(400, 'Tenant ID is required');

      const department = await prisma.department.create({
        data: {
          tenantId,
          name: req.body.name,
          code: req.body.code.toUpperCase(),
        },
      });
      return res.status(201).json({ department });
    } catch (err) {
      return next(err);
    }
  }
);

collegesRouter.patch(
  '/:id/subscription',
  requireAuth,
  requireRoles('SUPER_ADMIN'),
  validateBody(
    z.object({
      planTier: z.enum(['STARTER', 'GROWTH', 'ENTERPRISE']).optional(),
      status: z.enum(['ACTIVE', 'TRIAL', 'PAST_DUE', 'SUSPENDED']).optional(),
      features: z.record(z.boolean()).optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantId = String(req.params.id);
      if (req.body.features) {
        await prisma.tenant.update({
          where: { id: tenantId },
          data: { features: req.body.features, planTier: req.body.planTier },
        });
      }
      const sub = await prisma.subscription.update({
        where: { tenantId },
        data: {
          planTier: req.body.planTier,
          status: req.body.status,
        },
      });
      await recordAuditLog({
        req,
        tenantId,
        action: 'SUBSCRIPTION_UPDATED',
        resource: 'Subscription',
        resourceId: sub.id,
      });
      return res.json({ subscription: sub });
    } catch (err) {
      return next(err);
    }
  }
);
