import { z } from 'zod';
import { WebsiteMode } from '../enums/modes.enum';

export const AnalyzeRequestSchema = z.object({
  url: z.string().url(),
  title: z.string(),
  textContent: z.string(),
  metadata: z.record(z.any()).optional(),
});

export const ChatRequestSchema = z.object({
  url: z.string().url(),
  mode: z.nativeEnum(WebsiteMode),
  message: z.string(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string()
  })),
  context: z.string()
});
