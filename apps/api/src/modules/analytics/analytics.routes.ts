import { Router, Request, Response, NextFunction } from 'express';
import { INTERVIEW_TRACKS } from '@elqyra/shared';
import { prisma, ensureInterviewSchema } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { requireRoles } from '../../middleware/rbac';
import { AppError } from '../../middleware/errorHandler';

export const analyticsRouter = Router();

// Student personalized dashboard feed (sequential queries for PGlite safety)
analyticsRouter.get(
  '/student-dashboard',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.sub;
      const tenantId = req.user!.tenantId;

      const student = await prisma.studentProfile.findUnique({
        where: { userId },
        include: { studentSkills: { include: { skill: true } } },
      });

      const enrollments = await prisma.enrollment.findMany({
        where: { userId },
        include: { course: { select: { id: true, title: true, category: true } } },
        orderBy: { enrolledAt: 'desc' },
      });

      const upcomingAssessments = await prisma.assessment.findMany({
        where: { isPublished: true, ...(tenantId ? { tenantId } : {}) },
        select: { id: true, title: true, category: true, durationMinutes: true },
        take: 4,
      });

      const upcomingDrives = await prisma.placementDrive.findMany({
        where: tenantId ? { tenantId } : {},
        include: {
          company: { select: { name: true } },
          job: { select: { title: true, salaryMaxLpa: true } },
        },
        orderBy: { driveDate: 'asc' },
        take: 4,
      });

      const badges = await prisma.userBadge.findMany({
        where: { userId },
        include: { badge: true },
      });

      const codingSolved = await prisma.codingSubmission.count({
        where: { userId, verdict: 'ACCEPTED' },
      });

      const assessmentSubs = await prisma.assessmentSubmission.findMany({
        where: { userId },
        orderBy: { submittedAt: 'desc' },
        take: 5,
      });

      const higherRanked = student
        ? await prisma.studentProfile.count({
            where: { tenantId: student.tenantId, xpPoints: { gt: student.xpPoints } },
          })
        : 0;

      const skillGaps = (student?.studentSkills || [])
        .filter((s) => s.proficiency < 75)
        .map((s) => ({ skill: s.skill.name, proficiency: s.proficiency }));

      const avgSkillScore = student?.studentSkills.length
        ? Math.round(
            student.studentSkills.reduce((acc, s) => acc + s.proficiency, 0) /
              student.studentSkills.length
          )
        : 60;

      const payload = {
        student,
        leaderboardRank: higherRanked + 1,
        avgSkillScore,
        codingSolved,
        enrollments,
        upcomingAssessments,
        upcomingDrives,
        badges: badges.map((b) => b.badge),
        skillGaps,
        recentAssessments: assessmentSubs,
      };

      return res.json({
        data: payload,
        meta: { generatedAt: new Date().toISOString() },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Institutional / Faculty / HOD / Principal / TPO / Super Admin analytics
analyticsRouter.get(
  '/college-overview',
  requireAuth,
  requireRoles('FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ensureInterviewSchema();

      const requestedCollegeCode = req.query.college
        ? String(req.query.college).toUpperCase()
        : undefined;
      const requestedDeptCode = req.query.department
        ? String(req.query.department).toUpperCase()
        : undefined;

      let tenantId: string | null = req.user!.tenantId;

      if (req.user!.role === 'SUPER_ADMIN') {
        if (req.query.tenantId) {
          tenantId = String(req.query.tenantId);
        } else if (requestedCollegeCode) {
          const tenant = await prisma.tenant.findUnique({
            where: { code: requestedCollegeCode },
            select: { id: true },
          });
          if (!tenant) throw new AppError(404, `College ${requestedCollegeCode} not found`);
          tenantId = tenant.id;
        } else {
          tenantId = null;
        }
      } else if (requestedCollegeCode) {
        const ownTenant = tenantId
          ? await prisma.tenant.findUnique({ where: { id: tenantId }, select: { code: true } })
          : null;
        if (!ownTenant || ownTenant.code !== requestedCollegeCode) {
          throw new AppError(403, 'Cross-college analytics access denied');
        }
      }

      const tenantFilter = tenantId ? { tenantId } : {};

      // Sequential queries prevent overwhelming PGlite's single-threaded engine
      const allStudents = await prisma.studentProfile.findMany({
        where: tenantFilter,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              department: { select: { code: true, name: true } },
            },
          },
        },
      });

      const totalStudents =
        requestedDeptCode && requestedDeptCode !== 'ALL'
          ? allStudents.filter((s) => s.user.department?.code === requestedDeptCode)
          : allStudents;

      const totalFaculty = await prisma.user.count({
        where: { ...tenantFilter, role: 'FACULTY' },
      });
      const departments = await prisma.department.findMany({
        where: tenantFilter,
        orderBy: { code: 'asc' },
      });
      const applications = await prisma.jobApplication.findMany({ where: tenantFilter });
      const drivesCount = await prisma.placementDrive.count({ where: tenantFilter });
      const assessmentsCount = await prisma.assessment.count({ where: tenantFilter });
      const coursesCount = await prisma.course.count({ where: tenantFilter });

      const studentUserIds = new Set(totalStudents.map((s) => s.userId));
      const rawInterviewSessions = await prisma.interviewSession.findMany({
        where: {
          ...(tenantId ? { tenantId } : {}),
          track: { not: null },
        },
        select: {
          userId: true,
          track: true,
          status: true,
          overallScore: true,
        },
      });

      const scopedInterviewSessions =
        requestedDeptCode && requestedDeptCode !== 'ALL'
          ? rawInterviewSessions.filter((s) => studentUserIds.has(s.userId))
          : rawInterviewSessions;

      const completedInterviews = scopedInterviewSessions.filter(
        (s) => s.status === 'COMPLETED' && s.overallScore !== null
      );

      const interviewMetrics = {
        totalSessions: scopedInterviewSessions.length,
        completedSessions: completedInterviews.length,
        avgScorePct: completedInterviews.length
          ? Math.round(
              completedInterviews.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) /
                completedInterviews.length
            )
          : 0,
        byTrack: INTERVIEW_TRACKS.map((track) => {
          const items = completedInterviews.filter((s) => s.track === track);
          return {
            track,
            completed: items.length,
            avgScore: items.length
              ? Math.round(items.reduce((sum, s) => sum + (s.overallScore ?? 0), 0) / items.length)
              : 0,
          };
        }),
      };

      const offeredCount = applications.filter((a) => a.status === 'OFFERED').length;
      const shortlistedCount = applications.filter((a) => a.status === 'SHORTLISTED').length;
      const avgCgpa = totalStudents.length
        ? Number(
            (totalStudents.reduce((s, st) => s + st.cgpa, 0) / totalStudents.length).toFixed(2)
          )
        : 0;
      const avgReadiness = totalStudents.length
        ? Math.round(
            totalStudents.reduce((s, st) => s + st.placementReadiness, 0) / totalStudents.length
          )
        : 0;

      const departmentBreakdown = departments.map((dept) => {
        const deptStudents = allStudents.filter((st) => st.user.department?.code === dept.code);
        return {
          code: dept.code,
          name: dept.name,
          studentCount: deptStudents.length,
          avgCgpa: deptStudents.length
            ? Number(
                (deptStudents.reduce((s, st) => s + st.cgpa, 0) / deptStudents.length).toFixed(2)
              )
            : 0,
          avgReadiness: deptStudents.length
            ? Math.round(
                deptStudents.reduce((s, st) => s + st.placementReadiness, 0) / deptStudents.length
              )
            : 0,
        };
      });

      const weakStudents = totalStudents
        .filter((st) => st.placementReadiness < 65 || st.activeBacklogs > 0)
        .map((st) => ({
          name: st.user.fullName,
          rollNumber: st.rollNumber,
          department: st.user.department?.code || 'N/A',
          cgpa: st.cgpa,
          activeBacklogs: st.activeBacklogs,
          readiness: st.placementReadiness,
        }));

      let saasMetrics = null;
      if (req.user!.role === 'SUPER_ADMIN') {
        const tenants = await prisma.tenant.count();
        const subscriptions = await prisma.subscription.findMany();
        const auditEvents = await prisma.auditLog.count();
        saasMetrics = {
          totalTenants: tenants,
          totalAiTokensUsed: subscriptions.reduce((s, sub) => s + sub.aiTokensUsed, 0),
          totalStorageMb: subscriptions.reduce((s, sub) => s + sub.storageUsedMb, 0),
          auditEvents,
        };
      }

      const data = {
        summary: {
          totalStudents: totalStudents.length,
          totalFaculty,
          departmentsCount: departments.length,
          drivesCount,
          assessmentsCount,
          coursesCount,
          applicationsCount: applications.length,
          shortlistedCount,
          offeredCount,
          avgCgpa,
          avgReadiness,
        },
        departmentBreakdown,
        weakStudents,
        interviewMetrics,
        saasMetrics,
        nirfNaacNotice:
          'Configurable NIRF/NAAC summary template. Institutional verification is required prior to regulatory submission.',
      };

      return res.json({
        data,
        meta: {
          tenantId,
          collegeFilter: requestedCollegeCode || null,
          departmentFilter: requestedDeptCode || 'ALL',
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// CSV Report Export
analyticsRouter.get(
  '/export/csv',
  requireAuth,
  requireRoles('FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tenantFilter =
        req.user!.role === 'SUPER_ADMIN' ? {} : { tenantId: req.user!.tenantId! };
      const students = await prisma.studentProfile.findMany({
        where: tenantFilter,
        include: {
          user: {
            select: { fullName: true, email: true, department: { select: { code: true } } },
          },
        },
        orderBy: { rollNumber: 'asc' },
      });

      const header =
        'RollNumber,FullName,Email,Department,GraduationYear,CGPA,Backlogs,ReadinessScore,XP\n';
      const rows = students
        .map(
          (s) =>
            `"${s.rollNumber}","${s.user.fullName}","${s.user.email}","${s.user.department?.code || ''}",${s.graduationYear},${s.cgpa},${s.activeBacklogs},${s.placementReadiness},${s.xpPoints}`
        )
        .join('\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="elqyra-college-report.csv"');
      return res.send(header + rows);
    } catch (err) {
      return next(err);
    }
  }
);
