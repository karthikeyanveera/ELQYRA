import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { aiService } from '../ai/ai.service';

export const careersRouter = Router();

const ROADMAP_TEMPLATES: Record<string, Array<{ title: string; topic: string; estimatedWeeks: number; resources: string[] }>> = {
  'Java Developer': [
    { title: 'Java 21 Fundamentals & OOP', topic: 'Java & OOP', estimatedWeeks: 2, resources: ['JVM & SOLID Principles', 'Collections & Streams'] },
    { title: 'SQL & Relational Databases', topic: 'SQL & PostgreSQL', estimatedWeeks: 2, resources: ['PostgreSQL Indexing & Joins'] },
    { title: 'Spring Boot & REST APIs', topic: 'Spring Boot & REST APIs', estimatedWeeks: 3, resources: ['Spring Web, JPA & Validation'] },
    { title: 'DSA & Problem Solving', topic: 'Data Structures & Algorithms', estimatedWeeks: 4, resources: ['Arrays, Trees, Graphs & DP'] },
    { title: 'Capstone Microservice + Mock Interviews', topic: 'Technical Communication', estimatedWeeks: 2, resources: ['ELQYRA AI Interview Simulator'] },
  ],
  'Full-Stack Developer': [
    { title: 'TypeScript, React & State Management', topic: 'TypeScript & React', estimatedWeeks: 3, resources: ['React + TanStack Query + Tailwind'] },
    { title: 'Node.js, Express & PostgreSQL', topic: 'SQL & PostgreSQL', estimatedWeeks: 3, resources: ['REST APIs + Prisma ORM'] },
    { title: 'DSA & System Design Basics', topic: 'Data Structures & Algorithms', estimatedWeeks: 4, resources: ['Coding Arena Daily Challenges'] },
    { title: 'Deployment, Docker & Interview Prep', topic: 'Technical Communication', estimatedWeeks: 2, resources: ['ATS Resume & Mock Interviews'] },
  ],
  'AI / Data Engineer': [
    { title: 'Python, NumPy & SQL Analytics', topic: 'SQL & PostgreSQL', estimatedWeeks: 2, resources: ['Python Data Pipelines'] },
    { title: 'Machine Learning & LLM Integration', topic: 'Data Structures & Algorithms', estimatedWeeks: 4, resources: ['Applied ML & Gemini APIs'] },
    { title: 'Portfolio Projects & Technical Interviews', topic: 'Technical Communication', estimatedWeeks: 2, resources: ['Portfolio Showcase & Mock Rounds'] },
  ],
};

careersRouter.get('/overview', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.sub },
      include: { studentSkills: { include: { skill: true } } },
    });

    const roadmaps = await prisma.careerRoadmap.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });

    const goals = await prisma.careerGoal.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });

    const assessmentSubs = await prisma.assessmentSubmission.findMany({
      where: { userId: req.user!.sub },
      orderBy: { submittedAt: 'desc' },
      take: 5,
    });

    const codingAccepted = await prisma.codingSubmission.count({
      where: { userId: req.user!.sub, verdict: 'ACCEPTED' },
    });

    const interviews = await prisma.interviewSession.findMany({
      where: { userId: req.user!.sub, status: 'COMPLETED' },
      orderBy: { completedAt: 'desc' },
      take: 3,
    });

    const projectsCount = await prisma.portfolioProject.count({
      where: { userId: req.user!.sub },
    });

    // Compute explainable readiness signals (transparently without guaranteeing hiring outcomes)
    const avgSkill = student?.studentSkills.length
      ? Math.round(
          student.studentSkills.reduce((s, x) => s + x.proficiency, 0) / student.studentSkills.length
        )
      : 55;
    const avgAssessment = assessmentSubs.length
      ? Math.round(assessmentSubs.reduce((s, a) => s + a.percentage, 0) / assessmentSubs.length)
      : 60;
    const avgInterview = interviews.length
      ? Math.round(
          interviews.reduce(
            (s, i) => s + (i.technicalScore + i.communicationScore + i.problemSolvingScore) / 3,
            0
          ) / interviews.length
        )
      : 60;

    const readinessScore = Math.min(
      98,
      Math.round(avgSkill * 0.35 + avgAssessment * 0.25 + avgInterview * 0.25 + Math.min(codingAccepted * 4, 15))
    );

    const roleRecommendations = [
      {
        role: 'Java Developer',
        fitScore: Math.min(96, Math.round(avgSkill * 0.6 + (codingAccepted > 0 ? 30 : 18))),
        reason: 'Aligned with your OOP/Java scores, SQL proficiency, and backend interests.',
      },
      {
        role: 'Full-Stack Developer',
        fitScore: Math.min(95, Math.round(avgSkill * 0.55 + Math.min(projectsCount * 10, 25) + 15)),
        reason: 'Strong match with TypeScript/React coursework and project portfolio.',
      },
      {
        role: 'AI / Data Engineer',
        fitScore: Math.min(92, Math.round(avgAssessment * 0.5 + avgSkill * 0.4)),
        reason: 'Supported by analytical aptitude performance and database skills.',
      },
    ];

    return res.json({
      student,
      roadmaps,
      goals,
      readinessScore,
      signals: { avgSkill, avgAssessment, avgInterview, codingAccepted, projectsCount },
      roleRecommendations,
    });
  } catch (err) {
    return next(err);
  }
});

careersRouter.post(
  '/roadmaps/generate',
  requireAuth,
  validateBody(
    z.object({
      targetRole: z.string().min(2).max(120),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const targetRole = req.body.targetRole;
      const student = await prisma.studentProfile.findUnique({
        where: { userId: req.user!.sub },
        include: { studentSkills: { include: { skill: true } } },
      });

      const templateKey = Object.keys(ROADMAP_TEMPLATES).find((k) =>
        targetRole.toLowerCase().includes(k.split(' ')[0].toLowerCase())
      ) || 'Java Developer';

      const baseMilestones = ROADMAP_TEMPLATES[templateKey];
      const skillMap = new Map(
        (student?.studentSkills || []).map((s) => [s.skill.name, s.proficiency])
      );

      const skillGaps = baseMilestones.map((m) => {
        const current = skillMap.get(m.topic) ?? 45;
        const required = 80;
        return {
          skill: m.topic,
          current,
          required,
          priority: required - current >= 25 ? 'HIGH' : required - current >= 10 ? 'MEDIUM' : 'ON_TRACK',
        };
      });

      const milestones = baseMilestones.map((m, idx) => ({
        id: `m-${idx + 1}`,
        ...m,
        status: (skillMap.get(m.topic) ?? 45) >= 80 ? 'COMPLETED' : idx === 0 ? 'IN_PROGRESS' : 'PENDING',
      }));

      const weeklyPlan = [
        { week: 1, focus: milestones[0].title, tasks: ['Complete 2 LMS lessons', 'Solve 3 Easy/Medium problems'] },
        { week: 2, focus: milestones[1]?.title || 'SQL & Backend', tasks: ['Practice SQL joins & indexing', 'Attempt 1 Aptitude Diagnostic'] },
        { week: 3, focus: milestones[2]?.title || 'Core Framework', tasks: ['Build REST API module', 'Push project to Portfolio'] },
        { week: 4, focus: 'Interview & ATS Readiness', tasks: ['Run 1 AI Mock Interview', 'Update ATS Resume'] },
      ];

      const aiText = await aiService.generateText({
        tenantId: req.user!.tenantId,
        systemInstruction: 'Explain in 2 concise sentences why this career roadmap fits the student profile. Do not guarantee placement.',
        prompt: `Target: ${targetRole}. CGPA: ${student?.cgpa ?? 'N/A'}. Gaps: ${JSON.stringify(skillGaps)}`,
      });

      const reasoning =
        aiText.text ||
        `Recommended for "${targetRole}" based on your CGPA (${student?.cgpa ?? 'N/A'}), current skill benchmarks, and prioritized gaps (${skillGaps
          .filter((g) => g.priority !== 'ON_TRACK')
          .map((g) => g.skill)
          .join(', ') || 'interview polish'}). These steps guide preparation and do not guarantee hiring outcomes.`;

      const roadmap = await prisma.careerRoadmap.create({
        data: {
          userId: req.user!.sub,
          targetRole,
          readinessScore: student?.placementReadiness ?? 65,
          reasoning,
          milestones,
          weeklyPlan,
          skillGaps,
          aiProvider: aiText.provider,
        },
      });

      return res.status(201).json({ roadmap });
    } catch (err) {
      return next(err);
    }
  }
);

careersRouter.post(
  '/goals',
  requireAuth,
  validateBody(
    z.object({
      title: z.string().min(3).max(160),
      targetRole: z.string().min(2).max(120),
      targetDate: z.string().optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const goal = await prisma.careerGoal.create({
        data: {
          userId: req.user!.sub,
          title: req.body.title,
          targetRole: req.body.targetRole,
          targetDate: req.body.targetDate ? new Date(req.body.targetDate) : null,
        },
      });
      return res.status(201).json({ goal });
    } catch (err) {
      return next(err);
    }
  }
);

careersRouter.patch(
  '/goals/:id',
  requireAuth,
  validateBody(
    z.object({
      progressPct: z.number().int().min(0).max(100),
      status: z.enum(['IN_PROGRESS', 'COMPLETED']).optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await prisma.careerGoal.updateMany({
        where: { id: String(req.params.id), userId: req.user!.sub },
        data: {
          progressPct: req.body.progressPct,
          status: req.body.status || (req.body.progressPct === 100 ? 'COMPLETED' : 'IN_PROGRESS'),
        },
      });
      return res.json({ updated });
    } catch (err) {
      return next(err);
    }
  }
);
