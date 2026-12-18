import Redis from 'ioredis';
import { env } from './env';
import { logger } from './logger';

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

class CacheService {
  private redis: Redis | null = null;
  private memory = new Map<string, MemoryEntry>();
  private useRedis = false;

  async init() {
    if (!env.REDIS_URL || env.NODE_ENV === 'test') {
      return;
    }
    try {
      const client = new Redis(env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        lazyConnect: true,
        connectTimeout: 1500,
        retryStrategy: () => null,
      });
      client.on('error', () => {
        // Silence unhandled error events when Redis is unavailable locally
      });
      await client.connect();
      await client.ping();
      this.redis = client;
      this.useRedis = true;
      logger.info('Connected to Redis cache');
    } catch {
      logger.warn('Redis unavailable; using in-memory cache fallback');
      this.useRedis = false;
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.useRedis && this.redis) {
      const raw = await this.redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      return null;
    }
    return JSON.parse(entry.value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.useRedis && this.redis) {
      await this.redis.set(key, serialized, 'EX', ttlSeconds);
      return;
    }
    this.memory.set(key, {
      value: serialized,
      expiresAt: ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async del(key: string): Promise<void> {
    if (this.useRedis && this.redis) {
      await this.redis.del(key);
      return;
    }
    this.memory.delete(key);
  }

  async close(): Promise<void> {
    if (this.redis) {
      await this.redis.quit();
      this.redis = null;
      this.useRedis = false;
    }
  }
}

export const cache = new CacheService();
