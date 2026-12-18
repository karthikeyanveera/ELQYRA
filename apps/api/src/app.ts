import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from './config/env';
import { prisma } from './config/db';
import { errorHandler } from './middleware/errorHandler';
import { validateBody } from './middleware/validate';
import { authRouter } from './modules/auth/auth.routes';
import { collegesRouter } from './modules/colleges/colleges.routes';
import { usersRouter } from './modules/users/users.routes';
import { notificationsRouter } from './modules/notifications/notifications.routes';
import { lmsRouter } from './modules/lms/lms.routes';
import { codingRouter } from './modules/coding/coding.routes';
import { assessmentsRouter } from './modules/assessments/assessments.routes';
import { aiRouter } from './modules/ai/ai.routes';
import { careersRouter } from './modules/careers/careers.routes';
import { resumesRouter } from './modules/resumes/resumes.routes';
import { placementsRouter } from './modules/placements/placements.routes';
import { engagementRouter } from './modules/engagement/engagement.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';
import { interviewsRouter } from './routes/interviews.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.use(
    '/api',
    rateLimit({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      skip: () => env.NODE_ENV === 'test',
    })
  );

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ELQYRA API',
      tagline: 'LEARN. BUILD. COMPETE. GET PLACED.',
      timestamp: new Date().toISOString(),
    });
  });

  app.post(
    '/api/v1/contact',
    validateBody(
      z.object({
        name: z.string().min(2, 'Name is required').max(120),
        email: z.string().email('Valid email address is required').max(255),
        topic: z.string().min(2).max(120),
        message: z.string().min(10, 'Message must be at least 10 characters').max(3000),
      })
    ),
    async (req, res, next) => {
      try {
        const { name, email, topic, message } = req.body;
        const ticket = await prisma.supportTicket.create({
          data: {
            userEmail: email.toLowerCase(),
            subject: `[${topic}] ${name}: ${message.slice(0, 140)}`,
            priority: 'MEDIUM',
            status: 'OPEN',
          },
        });
        return res.status(201).json({
          data: { id: ticket.id, status: ticket.status },
          meta: { receivedAt: ticket.createdAt },
        });
      } catch (err) {
        return next(err);
      }
    }
  );

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/colleges', collegesRouter);
  app.use('/api/v1/users', usersRouter);
  app.use('/api/v1/notifications', notificationsRouter);
  app.use('/api/v1/lms', lmsRouter);
  app.use('/api/v1/coding', codingRouter);
  app.use('/api/v1/assessments', assessmentsRouter);
  app.use('/api/v1/ai', aiRouter);
  app.use('/api/v1/careers', careersRouter);
  app.use('/api/v1/resumes', resumesRouter);
  app.use('/api/v1/placements', placementsRouter);
  app.use('/api/v1/engagement', engagementRouter);
  app.use('/api/v1/analytics', analyticsRouter);
  app.use('/api/v1/interviews', interviewsRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: 'Endpoint not found',
      message: 'The requested API route does not exist.',
    });
  });

  app.use(errorHandler);
  return app;
}
