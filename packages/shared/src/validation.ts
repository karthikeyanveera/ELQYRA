import { z } from 'zod';
import { ROLES } from './roles';
import { INTERVIEW_DIFFICULTIES, INTERVIEW_TRACKS } from './constants';

export const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  fullName: z.string().min(2).max(120),
  role: z.enum(ROLES).default('STUDENT'),
  collegeCode: z.string().min(2).max(32).optional(),
  departmentCode: z.string().min(1).max(32).optional(),
  graduationYear: z.number().int().min(2000).max(2035).optional(),
  rollNumber: z.string().max(40).optional(),
  companyName: z.string().max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  collegeCode: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/[A-Z]/)
    .regex(/[0-9]/),
});

export const collegeOnboardSchema = z.object({
  name: z.string().min(3).max(160),
  code: z
    .string()
    .min(2)
    .max(24)
    .regex(/^[A-Z0-9_-]+$/, 'College code must be uppercase alphanumeric'),
  domain: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  country: z.string().default('India'),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#4F46E5'),
  planTier: z.enum(['STARTER', 'GROWTH', 'ENTERPRISE']).default('ENTERPRISE'),
  adminEmail: z.string().email(),
  adminName: z.string().min(2).max(120),
  adminPassword: z.string().min(8).max(128),
  departments: z
    .array(
      z.object({
        name: z.string().min(2).max(100),
        code: z.string().min(2).max(16),
      })
    )
    .default([
      { name: 'Computer Science and Engineering', code: 'CSE' },
      { name: 'Information Technology', code: 'IT' },
      { name: 'Electronics and Communication', code: 'ECE' },
    ]),
});

export const courseCreateSchema = z.object({
  title: z.string().min(3).max(180),
  slug: z.string().min(3).max(180).optional(),
  category: z.string().min(2).max(60),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('INTERMEDIATE'),
  description: z.string().min(10).max(4000),
  estimatedHours: z.number().min(0.5).max(500).default(12),
  isPublished: z.boolean().default(true),
  lessons: z
    .array(
      z.object({
        title: z.string().min(2).max(180),
        contentType: z.enum(['VIDEO', 'PDF', 'INTERACTIVE', 'ARTICLE']).default('INTERACTIVE'),
        contentMarkdown: z.string().min(5),
        durationMinutes: z.number().int().min(1).max(300).default(20),
        orderIndex: z.number().int().min(0),
      })
    )
    .default([]),
});

export const codingSubmitSchema = z.object({
  problemId: z.string().uuid(),
  language: z.enum(['javascript', 'python', 'java', 'cpp', 'c', 'sql']),
  sourceCode: z.string().min(1).max(65536),
});

export const assessmentCreateSchema = z.object({
  title: z.string().min(3).max(180),
  category: z.enum([
    'QUANTITATIVE_APTITUDE',
    'LOGICAL_REASONING',
    'VERBAL_ABILITY',
    'TECHNICAL_MCQ',
    'DOMAIN_SPECIFIC',
    'CUSTOM_FACULTY',
  ]),
  durationMinutes: z.number().int().min(5).max(240),
  negativeMarking: z.number().min(0).max(2).default(0),
  randomizeQuestions: z.boolean().default(true),
  proctoringEnabled: z.boolean().default(false),
  departmentId: z.string().uuid().optional().nullable(),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(5),
        questionType: z.enum(['MCQ_SINGLE', 'MCQ_MULTI', 'NUMERIC']).default('MCQ_SINGLE'),
        topic: z.string().min(2).max(80),
        difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
        options: z.array(z.string()).min(2),
        correctAnswer: z.string(),
        explanation: z.string().optional(),
        marks: z.number().positive().default(1),
      })
    )
    .min(1),
});

export const jobCreateSchema = z.object({
  title: z.string().min(3).max(160),
  jobType: z.enum(['FULL_TIME', 'INTERNSHIP']).default('FULL_TIME'),
  location: z.string().min(2).max(120),
  isRemote: z.boolean().default(false),
  salaryMinLpa: z.number().min(0).max(200).optional(),
  salaryMaxLpa: z.number().min(0).max(200).optional(),
  stipendMonthly: z.number().int().min(0).max(500000).optional(),
  durationMonths: z.number().int().min(1).max(24).optional(),
  minCgpa: z.number().min(0).max(10).default(6.0),
  maxBacklogs: z.number().int().min(0).max(20).default(0),
  allowedDepartments: z.array(z.string()).default([]),
  eligibleGraduationYears: z.array(z.number().int()).default([2026, 2027]),
  requiredSkills: z.array(z.string()).default([]),
  description: z.string().min(10).max(5000),
  deadline: z.string(),
});

export const departmentCreateSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters').max(120),
  code: z
    .string()
    .min(2, 'Code must be 2–16 characters')
    .max(16)
    .regex(/^[A-Za-z0-9_-]+$/, 'Code must be alphanumeric'),
  tenantId: z.string().uuid().optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  language: z.enum(['en', 'ta']).optional(),
  phone: z.string().max(24).optional(),
  targetRole: z.string().max(120).optional(),
  careerInterests: z.array(z.string()).optional(),
  dailyGoalMinutes: z.number().int().min(10).max(360).optional(),
  githubUsername: z.string().max(64).optional(),
  linkedinUrl: z.string().max(240).optional(),
  bio: z.string().max(1000).optional(),
  cgpa: z.number().min(0).max(10).optional(),
  activeBacklogs: z.number().int().min(0).max(20).optional(),
});

export const forumPostCreateSchema = z.object({
  category: z.enum(['DOUBT', 'REFERRAL', 'PROJECT_COLLAB', 'SUCCESS_STORY']),
  title: z.string().min(4, 'Title must be at least 4 characters').max(180),
  body: z.string().min(10, 'Post body must be at least 10 characters').max(4000),
  tags: z.array(z.string()).default([]),
});

export const hackathonRegisterSchema = z.object({
  teamName: z.string().min(2, 'Team name is required').max(80),
  pitchSummary: z.string().max(1000).optional(),
  submissionUrl: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

export const certificateCreateSchema = z.object({
  title: z.string().min(3, 'Certificate title is required').max(160),
  issuer: z.string().min(2, 'Issuer is required').max(120),
  certType: z.enum(['COURSE', 'INTERNSHIP', 'HACKATHON', 'ACHIEVEMENT']),
  isPublic: z.boolean().default(true),
});

export const projectCreateSchema = z.object({
  title: z.string().min(2, 'Project title is required').max(140),
  description: z.string().min(10, 'Provide at least 10 characters describing your project').max(2000),
  techStack: z.array(z.string()).min(1, 'At least one technology is required'),
  githubUrl: z.string().url('Must be a valid GitHub URL').optional().or(z.literal('')),
  liveUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isPublic: z.boolean().default(true),
});

export const createInterviewSessionSchema = z.object({
  track: z.enum(INTERVIEW_TRACKS),
  difficulty: z.enum(INTERVIEW_DIFFICULTIES).default('Intermediate'),
  targetRole: z.string().min(2, 'Target role is required').max(120),
  focusSkills: z.array(z.string().max(60)).max(10).default([]),
});

export const submitInterviewAnswerSchema = z.object({
  turnId: z.string().uuid().optional(),
  answer: z.string().min(10, 'Please provide at least 10 characters in your answer').max(8000),
});
