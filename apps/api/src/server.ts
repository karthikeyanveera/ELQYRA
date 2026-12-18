import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { createApp } from './app';
import { env } from './config/env';
import { cache } from './config/cache';
import { logger } from './config/logger';
import { prisma, ensureInterviewSchema } from './config/db';
import { AuthPayload } from './middleware/auth';

export let io: SocketIOServer | null = null;

async function start() {
  await cache.init();
  await ensureInterviewSchema();
  const app = createApp();
  const server = http.createServer(app);

  io = new SocketIOServer(server, {
    cors: {
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error('Unauthorized'));
    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
      socket.data.user = payload;
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as AuthPayload;
    socket.join(`user:${user.sub}`);
    if (user.tenantId) {
      socket.join(`tenant:${user.tenantId}`);
    }
    socket.on('ping', () => socket.emit('pong', { ts: Date.now() }));
  });

  server.listen(env.PORT, () => {
    logger.info(`ELQYRA API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    await cache.close();
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  logger.error({ err }, 'Failed to start ELQYRA API');
  process.exit(1);
});
