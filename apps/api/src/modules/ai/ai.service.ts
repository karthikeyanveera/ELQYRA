import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../../config/env';
import { prisma } from '../../config/db';
import { cache } from '../../config/cache';

export { Type as GeminiSchemaType };

export interface AiGenerationOptions {
  tenantId?: string | null;
  cacheKey?: string;
  systemInstruction: string;
  prompt: string;
}

export interface AiJsonOptions {
  tenantId?: string | null;
  systemInstruction: string;
  prompt: string;
  responseSchema: any;
}

class AiProviderService {
  private client: GoogleGenAI | null = null;

  constructor() {
    if (env.AI_PROVIDER === 'gemini' && env.GEMINI_API_KEY) {
      this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    }
  }

  isLiveGeminiConfigured(): boolean {
    return Boolean(this.client);
  }

  async generateText(opts: AiGenerationOptions): Promise<{ text: string; provider: string }> {
    if (opts.cacheKey) {
      const cached = await cache.get<{ text: string; provider: string }>(opts.cacheKey);
      if (cached) return cached;
    }

    if (this.client && env.NODE_ENV !== 'test') {
      try {
        const response = await this.client.models.generateContent({
          model: env.GEMINI_MODEL,
          contents: opts.prompt,
          config: {
            systemInstruction: opts.systemInstruction,
            maxOutputTokens: env.AI_MAX_TOKENS,
            temperature: 0.4,
          },
        });
        const text = response.text || '';
        if (opts.tenantId) {
          await prisma.subscription.updateMany({
            where: { tenantId: opts.tenantId },
            data: { aiTokensUsed: { increment: 450 } },
          });
        }
        const result = { text, provider: `gemini:${env.GEMINI_MODEL}` };
        if (opts.cacheKey && text) {
          await cache.set(opts.cacheKey, result, 600);
        }
        return result;
      } catch {
        // Fall through to deterministic structured engine if external API call fails
      }
    }

    return { text: '', provider: 'elqyra-structured-engine' };
  }

  async generateStructuredJson<T>(
    opts: AiJsonOptions
  ): Promise<{ data: T | null; provider: string }> {
    if (this.client && env.NODE_ENV !== 'test') {
      try {
        const response = await this.client.models.generateContent({
          model: env.GEMINI_MODEL,
          contents: opts.prompt,
          config: {
            systemInstruction: opts.systemInstruction,
            maxOutputTokens: env.AI_MAX_TOKENS,
            temperature: 0.35,
            responseMimeType: 'application/json',
            responseSchema: opts.responseSchema,
          },
        });
        const raw = response.text || '';
        const parsed = JSON.parse(raw) as T;
        if (opts.tenantId) {
          await prisma.subscription.updateMany({
            where: { tenantId: opts.tenantId },
            data: { aiTokensUsed: { increment: 550 } },
          });
        }
        return { data: parsed, provider: `gemini:${env.GEMINI_MODEL}` };
      } catch {
        // Graceful fallback when Gemini key is invalid, rate-limited, or network unavailable
      }
    }
    return { data: null, provider: 'elqyra-structured-engine' };
  }
}

export const aiService = new AiProviderService();
