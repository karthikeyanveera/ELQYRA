import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { projectCreateSchema } from '@elqyra/shared';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';

export const resumesRouter = Router();

function analyzeResumeAts(content: any) {
  const skills: string[] = Array.isArray(content?.skills) ? content.skills : [];
  const projects: any[] = Array.isArray(content?.projects) ? content.projects : [];
  const summary: string = content?.summary || '';
  const experience: any[] = Array.isArray(content?.experience) ? content.experience : [];

  let completeness = 25;
  const suggestions: string[] = [];

  if (summary.length >= 40) completeness += 20;
  else suggestions.push('Add a concise 2–3 sentence career summary tailored to your target role.');

  if (skills.length >= 5) completeness += 20;
  else suggestions.push('List at least 5 core technical skills (languages, frameworks, databases).');

  if (projects.length >= 2) completeness += 20;
  else suggestions.push('Include at least 2 projects with measurable outcomes and tech stack.');

  if (experience.length >= 1) completeness += 15;
  else suggestions.push('Add internship, hackathon, or open-source contribution experience.');

  const atsScore = Math.min(98, completeness - (suggestions.length > 0 ? 4 : 0));
  return { completenessScore: Math.min(100, completeness), atsScore, suggestions };
}

resumesRouter.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user!.sub },
      orderBy: { updatedAt: 'desc' },
    });
    const projects = await prisma.portfolioProject.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ resumes, projects });
  } catch (err) {
    return next(err);
  }
});

resumesRouter.post(
  '/',
  requireAuth,
  validateBody(
    z.object({
      title: z.string().min(2).max(120),
      template: z.enum(['MODERN_INDIGO', 'CLASSIC_EXECUTIVE', 'MINIMAL_TECH']).default('MODERN_INDIGO'),
      content: z.record(z.unknown()),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const latest = await prisma.resume.findFirst({
        where: { userId: req.user!.sub, title: req.body.title },
        orderBy: { version: 'desc' },
      });

      const analysis = analyzeResumeAts(req.body.content);
      const resume = await prisma.resume.create({
        data: {
          userId: req.user!.sub,
          title: req.body.title,
          template: req.body.template,
          version: (latest?.version ?? 0) + 1,
          content: req.body.content,
          atsScore: analysis.atsScore,
          completenessScore: analysis.completenessScore,
          suggestions: analysis.suggestions,
        },
      });
      return res.status(201).json({ resume });
    } catch (err) {
      return next(err);
    }
  }
);

resumesRouter.post(
  '/projects',
  requireAuth,
  validateBody(projectCreateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const project = await prisma.portfolioProject.create({
        data: {
          userId: req.user!.sub,
          title: req.body.title,
          description: req.body.description,
          techStack: req.body.techStack,
          githubUrl: req.body.githubUrl || null,
          liveUrl: req.body.liveUrl || null,
          isPublic: req.body.isPublic,
        },
      });
      return res.status(201).json({ project });
    } catch (err) {
      return next(err);
    }
  }
);

resumesRouter.delete('/projects/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await prisma.portfolioProject.deleteMany({
      where: { id: String(req.params.id), userId: req.user!.sub },
    });
    if (deleted.count === 0) throw new AppError(404, 'Project not found');
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});
