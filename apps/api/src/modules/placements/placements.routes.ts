import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { jobCreateSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';
import { recordAuditLog } from '../../middleware/auditLog';

export const placementsRouter = Router();

export interface EligibilityEvaluation {
  status: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'ELIGIBILITY_PENDING_VERIFICATION';
  reasons: string[];
  requiredImprovements: string[];
}

export function evaluateEligibility(
  student: {
    cgpa: number;
    activeBacklogs: number;
    graduationYear: number;
    academicVerified: boolean;
  } | null,
  deptCode: string | null | undefined,
  job: {
    minCgpa: number;
    maxBacklogs: number;
    allowedDepartments: string[];
    eligibleGraduationYears: number[];
  }
): EligibilityEvaluation {
  if (!student) {
    return {
      status: 'ELIGIBILITY_PENDING_VERIFICATION',
      reasons: ['Student academic profile is not yet provisioned.'],
      requiredImprovements: ['Complete your academic profile with your college registrar.'],
    };
  }

  const reasons: string[] = [];
  const requiredImprovements: string[] = [];

  if (student.cgpa < job.minCgpa) {
    reasons.push(`CGPA ${student.cgpa.toFixed(2)} is below required ${job.minCgpa.toFixed(2)}`);
    requiredImprovements.push(
      `Improve cumulative CGPA by ${(job.minCgpa - student.cgpa).toFixed(2)} points.`
    );
  }
  if (student.activeBacklogs > job.maxBacklogs) {
    reasons.push(
      `Active backlogs (${student.activeBacklogs}) exceed allowed maximum (${job.maxBacklogs})`
    );
    requiredImprovements.push(`Clear ${student.activeBacklogs - job.maxBacklogs} active backlog(s).`);
  }
  if (
    job.allowedDepartments.length > 0 &&
    deptCode &&
    !job.allowedDepartments.includes(deptCode)
  ) {
    reasons.push(`Department ${deptCode} is outside allowed branches (${job.allowedDepartments.join(', ')})`);
  }
  if (
    job.eligibleGraduationYears.length > 0 &&
    !job.eligibleGraduationYears.includes(student.graduationYear)
  ) {
    reasons.push(`Graduation year ${student.graduationYear} does not match ${job.eligibleGraduationYears.join(', ')}`);
  }

  if (!student.academicVerified) {
    return {
      status: 'ELIGIBILITY_PENDING_VERIFICATION',
      reasons:
        reasons.length > 0
          ? ['Academic record awaiting college verification', ...reasons]
          : ['Academic self-correction is pending verification by your Placement Officer'],
      requiredImprovements,
    };
  }

  if (reasons.length > 0) {
    return { status: 'NOT_ELIGIBLE', reasons, requiredImprovements };
  }

  return {
    status: 'ELIGIBLE',
    reasons: ['All CGPA, backlog, branch, and graduation year criteria satisfied'],
    requiredImprovements: [],
  };
}

placementsRouter.get('/jobs', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobType = req.query.jobType as string | undefined;
    const student =
      req.user!.role === 'STUDENT'
        ? await prisma.studentProfile.findUnique({ where: { userId: req.user!.sub } })
        : null;
    const userDept = req.user!.departmentId
      ? await prisma.department.findUnique({ where: { id: req.user!.departmentId } })
      : null;

    const recruiterProfile =
      req.user!.role === 'COMPANY_RECRUITER'
        ? await prisma.companyRecruiterProfile.findUnique({ where: { userId: req.user!.sub } })
        : null;

    const jobs = await prisma.jobPosting.findMany({
      where: {
        isActive: true,
        ...(jobType && jobType !== 'ALL' ? { jobType: jobType as any } : {}),
        ...(recruiterProfile
          ? { companyId: recruiterProfile.companyId }
          : req.user!.tenantId
            ? { OR: [{ tenantId: null }, { tenantId: req.user!.tenantId }] }
            : {}),
      },
      include: {
        company: true,
        applications:
          req.user!.role === 'STUDENT'
            ? { where: { userId: req.user!.sub } }
            : { select: { id: true, status: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const enriched = jobs.map((j) => ({
      ...j,
      eligibility:
        req.user!.role === 'STUDENT'
          ? evaluateEligibility(student, userDept?.code, j)
          : undefined,
    }));

    return res.json({ jobs: enriched });
  } catch (err) {
    return next(err);
  }
});

placementsRouter.post(
  '/jobs',
  requireAuth,
  requireRoles('COMPANY_RECRUITER', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(jobCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req.body;
      let companyId: string;

      if (req.user!.role === 'COMPANY_RECRUITER') {
        const rp = await prisma.companyRecruiterProfile.findUnique({
          where: { userId: req.user!.sub },
        });
        if (!rp) throw new AppError(400, 'Recruiter company profile missing');
        companyId = rp.companyId;
      } else {
        const company = await prisma.company.findFirst();
        if (!company) throw new AppError(400, 'No partner company registered');
        companyId = company.id;
      }

      const job = await prisma.jobPosting.create({
        data: {
          companyId,
          tenantId: req.user!.role === 'COMPANY_RECRUITER' ? null : req.user!.tenantId,
          title: data.title,
          jobType: data.jobType,
          location: data.location,
          isRemote: data.isRemote,
          salaryMinLpa: data.salaryMinLpa,
          salaryMaxLpa: data.salaryMaxLpa,
          stipendMonthly: data.stipendMonthly,
          durationMonths: data.durationMonths,
          minCgpa: data.minCgpa,
          maxBacklogs: data.maxBacklogs,
          allowedDepartments: data.allowedDepartments,
          eligibleGraduationYears: data.eligibleGraduationYears,
          requiredSkills: data.requiredSkills,
          description: data.description,
          deadline: new Date(data.deadline),
        },
        include: { company: true },
      });

      return res.status(201).json({ job });
    } catch (err) {
      return next(err);
    }
  }
);

placementsRouter.post(
  '/jobs/:id/apply',
  requireAuth,
  requireRoles('STUDENT'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const job = await prisma.jobPosting.findUnique({ where: { id: String(req.params.id) } });
      if (!job || !job.isActive) throw new AppError(404, 'Job posting not found');
      if (job.tenantId && job.tenantId !== req.user!.tenantId) {
        throw new AppError(403, 'Job posting is restricted to another college');
      }

      const student = await prisma.studentProfile.findUnique({ where: { userId: req.user!.sub } });
      const userDept = req.user!.departmentId
        ? await prisma.department.findUnique({ where: { id: req.user!.departmentId } })
        : null;
      const evalResult = evaluateEligibility(student, userDept?.code, job);

      // Transparent rule: never auto-reject on pending verification, only block confirmed NOT_ELIGIBLE
      if (evalResult.status === 'NOT_ELIGIBLE') {
        throw new AppError(400, `Not eligible: ${evalResult.reasons.join('; ')}`);
      }

      const application = await prisma.jobApplication.upsert({
        where: { jobId_userId: { jobId: job.id, userId: req.user!.sub } },
        update: {},
        create: {
          jobId: job.id,
          userId: req.user!.sub,
          tenantId: req.user!.tenantId!,
          currentRound:
            evalResult.status === 'ELIGIBILITY_PENDING_VERIFICATION'
              ? 'Pending Academic Verification'
              : 'Applied',
        },
      });

      return res.status(201).json({ application, eligibility: evalResult });
    } catch (err) {
      return next(err);
    }
  }
);

placementsRouter.get('/applications', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    let where: any = {};
    if (req.user!.role === 'STUDENT') {
      where = { userId: req.user!.sub };
    } else if (req.user!.role === 'COMPANY_RECRUITER') {
      const rp = await prisma.companyRecruiterProfile.findUnique({ where: { userId: req.user!.sub } });
      where = { job: { companyId: rp?.companyId } };
    } else if (req.user!.role !== 'SUPER_ADMIN') {
      where = { tenantId: req.user!.tenantId! };
    }

    const applications = await prisma.jobApplication.findMany({
      where,
      include: {
        job: { include: { company: true } },
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            department: { select: { code: true, name: true } },
            studentProfile: {
              select: { rollNumber: true, cgpa: true, activeBacklogs: true, graduationYear: true, academicVerified: true },
            },
          },
        },
        logbooks: { orderBy: { weekNumber: 'asc' } },
      },
      orderBy: { appliedAt: 'desc' },
    });

    return res.json({ applications });
  } catch (err) {
    return next(err);
  }
});

placementsRouter.patch(
  '/applications/:id/status',
  requireAuth,
  requireRoles('COMPANY_RECRUITER', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  validateBody(
    z.object({
      status: z.enum(['APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'REJECTED']),
      currentRound: z.string().min(2).max(80).optional(),
      offerPackageLpa: z.number().min(0).max(200).optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appId = String(req.params.id);
      const existing = await prisma.jobApplication.findUnique({
        where: { id: appId },
        include: { job: true },
      });
      if (!existing) throw new AppError(404, 'Application not found');

      if (
        ['PLACEMENT_OFFICER', 'COLLEGE_ADMIN'].includes(req.user!.role) &&
        existing.tenantId !== req.user!.tenantId
      ) {
        throw new AppError(403, 'Cross-college application update denied');
      }

      const updated = await prisma.jobApplication.update({
        where: { id: appId },
        data: {
          status: req.body.status,
          currentRound: req.body.currentRound ?? req.body.status,
          offerPackageLpa: req.body.offerPackageLpa,
        },
      });

      await prisma.notification.create({
        data: {
          userId: existing.userId,
          type: 'PLACEMENT',
          title: `Application Status Updated: ${existing.job.title}`,
          message: `Your application moved to ${req.body.status.replace(/_/g, ' ')}.`,
          link: '/placements',
        },
      });

      await recordAuditLog({
        req,
        tenantId: existing.tenantId,
        action: 'APPLICATION_STATUS_UPDATED',
        resource: 'JobApplication',
        resourceId: existing.id,
        metadata: { status: req.body.status },
      });

      return res.json({ application: updated });
    } catch (err) {
      return next(err);
    }
  }
);

placementsRouter.get('/drives', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const drives = await prisma.placementDrive.findMany({
      where: req.user!.tenantId ? { tenantId: req.user!.tenantId } : {},
      include: { company: true, job: true },
      orderBy: { driveDate: 'asc' },
    });
    return res.json({ drives });
  } catch (err) {
    return next(err);
  }
});

// Internship weekly logbook entry
placementsRouter.post(
  '/applications/:id/logbooks',
  requireAuth,
  requireRoles('STUDENT'),
  validateBody(
    z.object({
      weekNumber: z.number().int().min(1).max(52),
      hoursWorked: z.number().int().min(1).max(80),
      summary: z.string().min(10).max(2000),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const logbook = await prisma.internshipLogbook.create({
        data: {
          applicationId: String(req.params.id),
          userId: req.user!.sub,
          weekNumber: req.body.weekNumber,
          hoursWorked: req.body.hoursWorked,
          summary: req.body.summary,
        },
      });
      return res.status(201).json({ logbook });
    } catch (err) {
      return next(err);
    }
  }
);
