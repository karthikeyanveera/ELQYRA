import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError } from '../../middleware/errorHandler';
import { aiService } from './ai.service';

export const aiRouter = Router();

// Unified AI Assistant endpoint covering Mentor, Coding Explainer, Aptitude Tutor, Study Planner, Project Assistant
aiRouter.post(
  '/assist',
  requireAuth,
  validateBody(
    z.object({
      mode: z.enum([
        'CAREER_MENTOR',
        'CODING_EXPLAINER',
        'APTITUDE_TUTOR',
        'STUDY_PLANNER',
        'PROJECT_ASSISTANT',
        'RESUME_ASSISTANT',
      ]),
      prompt: z.string().min(3).max(4000),
      context: z.record(z.unknown()).optional(),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { mode, prompt, context } = req.body;
      const student = await prisma.studentProfile.findUnique({
        where: { userId: req.user!.sub },
        include: { studentSkills: { include: { skill: true } } },
      });

      const systemInstruction = `You are ELQYRA's ${mode.replace(/_/g, ' ')} AI assistant. Give concise, accurate, actionable guidance tailored to engineering students. Never guarantee job placement or predict hiring outcomes as certain facts.`;

      const aiRes = await aiService.generateText({
        tenantId: req.user!.tenantId,
        systemInstruction,
        prompt: `Student Profile: targetRole=${student?.targetRole || 'Software Engineer'}, CGPA=${student?.cgpa ?? 'N/A'}, skills=${student?.studentSkills.map((s) => `${s.skill.name}:${s.proficiency}%`).join(', ')}.\nContext: ${JSON.stringify(context || {})}\nQuestion: ${prompt}`,
      });

      if (aiRes.text) {
        return res.json({ reply: aiRes.text, provider: aiRes.provider });
      }

      // Structured transparent fallback when Gemini API key is not configured
      const skillSummary =
        student?.studentSkills
          .sort((a, b) => a.proficiency - b.proficiency)
          .slice(0, 2)
          .map((s) => `${s.skill.name} (${s.proficiency}%)`)
          .join(', ') || 'Data Structures, SQL';

      const fallbackReplies: Record<string, string> = {
        CAREER_MENTOR: `Based on your current profile (${student?.targetRole || 'Software Engineer'}, CGPA ${student?.cgpa ?? 'N/A'}), prioritize strengthening ${skillSummary}. Focus on building 2 verifiable GitHub projects and solving 3 medium DSA problems per week. Note: Recommendations guide preparation and do not guarantee hiring outcomes.`,
        CODING_EXPLAINER: `Approach breakdown for "${prompt.slice(0, 80)}":\n1. Identify input constraints and target O(n) or O(n log n) complexity.\n2. Use a HashMap/Set for constant-time lookups or Two Pointers for sorted arrays.\n3. Verify edge cases: empty input, duplicates, and negative values.`,
        APTITUDE_TUTOR: `Step-by-step method:\n1. Convert word statements into ratio/rate equations.\n2. Standardize units (e.g., km/hr * 5/18 = m/s).\n3. Sanity-check magnitude against options to eliminate outliers quickly.`,
        STUDY_PLANNER: `Weekly Study Blueprint (${student?.dailyGoalMinutes ?? 45} mins/day):\n• Mon–Tue: Core fundamentals & LMS lessons\n• Wed–Thu: 2 timed coding problems + SQL queries\n• Fri: Quantitative & logical aptitude sprint\n• Sat: AI Mock Interview + weak-topic revision`,
        PROJECT_ASSISTANT: `Recommended Architecture:\n• Backend: Modular REST API with Zod validation and PostgreSQL schema\n• Frontend: TypeScript + React with clean loading/error states\n• Differentiator: Add automated unit/integration tests and deploy with Docker.`,
        RESUME_ASSISTANT: `ATS Optimization Tips:\n• Lead bullets with measurable impact (e.g., "Reduced API latency by 38% using Redis caching").\n• Mirror exact technical keywords from the job description.\n• Keep layout single-column with clear Skills, Projects, and Education sections.`,
      };

      return res.json({
        reply: fallbackReplies[mode],
        provider: aiRes.provider,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// AI Interview Simulator: Start session
aiRouter.post(
  '/interviews/start',
  requireAuth,
  validateBody(
    z.object({
      interviewType: z.enum([
        'TECHNICAL',
        'HR',
        'BEHAVIORAL',
        'CODING',
        'COMPANY_SPECIFIC',
        'COMMUNICATION',
      ]),
      targetRole: z.string().min(2).max(120),
      companyName: z.string().max(120).optional(),
      consentRecorded: z.boolean().default(false),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { interviewType, targetRole, companyName, consentRecorded } = req.body;
      const bank: Record<string, string[]> = {
        TECHNICAL: [
          `Explain how you would design a scalable REST API for ${targetRole} with proper indexing and caching.`,
          'Compare HashMap/HashTable collision handling and when O(n) worst-case occurs.',
          'Describe a challenging bug you debugged in a recent project and how you verified the fix.',
        ],
        HR: [
          `Why are you interested in a ${targetRole} role${companyName ? ` at ${companyName}` : ''}?`,
          'Tell me about a time you adapted quickly when requirements changed mid-project.',
          'How do you prioritize learning new technologies alongside academic deadlines?',
        ],
        BEHAVIORAL: [
          'Describe a conflict or disagreement in a team project and how you resolved it constructively.',
          'Share an example of taking ownership beyond your assigned module.',
        ],
        CODING: [
          'Walk through an O(n) algorithm to detect cycles or find subarray sums in linear time.',
          'How do you test boundary conditions before submitting code?',
        ],
        COMPANY_SPECIFIC: [
          `What products or engineering challenges stand out to you about ${companyName || 'this company'}?`,
          'Design a clean Object-Oriented solution for a rate limiter or booking system.',
        ],
        COMMUNICATION: [
          'Explain a complex technical concept (such as database indexing or JWT auth) to a non-technical stakeholder in 60 seconds.',
          'Summarize your flagship project: problem, architecture, and measurable outcome.',
        ],
      };

      const questions = bank[interviewType] || bank.TECHNICAL;
      const turns = questions.map((q) => ({
        question: q,
        answerTranscript: '',
        followUp: '',
        feedback: '',
      }));

      const session = await prisma.interviewSession.create({
        data: {
          userId: req.user!.sub,
          tenantId: req.user!.tenantId,
          interviewType,
          targetRole,
          companyName,
          consentRecorded,
          questionsAndTurns: turns,
        },
      });

      return res.status(201).json({ session });
    } catch (err) {
      return next(err);
    }
  }
);

// Submit answers & evaluate interview
aiRouter.post(
  '/interviews/:id/evaluate',
  requireAuth,
  validateBody(
    z.object({
      answers: z.array(z.string().min(1)).min(1),
    })
  ),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await prisma.interviewSession.findUnique({
        where: { id: String(req.params.id) },
      });
      if (!session || session.userId !== req.user!.sub) {
        throw new AppError(404, 'Interview session not found');
      }

      const existingTurns = (session.questionsAndTurns as any[]) || [];
      const answers: string[] = req.body.answers;

      const avgWords =
        answers.reduce((sum, a) => sum + a.trim().split(/\s+/).length, 0) / answers.length;
      const technicalTerms = ['api', 'database', 'index', 'complexity', 'cache', 'test', 'architecture', 'oauth', 'sql', 'o(n)', 'o(log'];
      const combined = answers.join(' ').toLowerCase();
      const termHits = technicalTerms.filter((t) => combined.includes(t)).length;

      const technicalScore = Math.min(96, 58 + termHits * 6);
      const communicationScore = Math.min(95, Math.round(55 + Math.min(avgWords, 60) * 0.65));
      const relevanceScore = Math.min(94, 62 + Math.min(answers.length, 3) * 10);
      const problemSolvingScore = Math.min(95, 60 + termHits * 5);
      const clarityScore = Math.min(94, Math.round((communicationScore + relevanceScore) / 2));

      const aiRes = await aiService.generateText({
        tenantId: req.user!.tenantId,
        systemInstruction:
          'You are an interview coach evaluating written/transcribed interview answers. Do not claim to detect personality, honesty, or confidence from facial appearance. Provide concise constructive feedback and specific answer improvements.',
        prompt: `Role: ${session.targetRole}\nQuestions & Answers:\n${existingTurns
          .map((t, i) => `Q${i + 1}: ${t.question}\nA${i + 1}: ${answers[i] || ''}`)
          .join('\n\n')}`,
      });

      const updatedTurns = existingTurns.map((t, i) => ({
        ...t,
        answerTranscript: answers[i] || '',
        followUp:
          i === 0
            ? `Follow-up: How would your answer handle 10x traffic or edge-case failures?`
            : 'Follow-up: What trade-offs did you consider?',
        feedback:
          (answers[i]?.split(/\s+/).length || 0) < 15
            ? 'Expand your answer using the STAR structure (Situation, Task, Action, Result) and include concrete metrics.'
            : 'Good structure. Adding explicit complexity bounds or latency/reliability metrics will make it stronger.',
      }));

      const overallFeedback =
        aiRes.text ||
        `Evaluated across 5 dimensions (Technical ${technicalScore}%, Communication ${communicationScore}%, Relevance ${relevanceScore}%, Problem Solving ${problemSolvingScore}%, Clarity ${clarityScore}%). Note: Scores evaluate content and clarity of your responses, not personality or facial traits.`;

      const updated = await prisma.interviewSession.update({
        where: { id: session.id },
        data: {
          questionsAndTurns: updatedTurns,
          technicalScore,
          communicationScore,
          relevanceScore,
          problemSolvingScore,
          clarityScore,
          overallFeedback,
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      if (req.user!.role === 'STUDENT') {
        await prisma.studentProfile.updateMany({
          where: { userId: req.user!.sub },
          data: { xpPoints: { increment: 45 } },
        });
      }

      return res.json({ session: updated });
    } catch (err) {
      return next(err);
    }
  }
);

aiRouter.get('/interviews', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessions = await prisma.interviewSession.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ sessions });
  } catch (err) {
    return next(err);
  }
});

// Privacy retention control: delete interview session & transcript
aiRouter.delete('/interviews/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.interviewSession.deleteMany({
      where: { id: String(req.params.id), userId: req.user!.sub },
    });
    return res.json({ message: 'Interview recording and transcript deleted permanently' });
  } catch (err) {
    return next(err);
  }
});
