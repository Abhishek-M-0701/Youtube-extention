const fs = require('fs');
const path = require('path');

const write = (relPath, content) => {
  const fullPath = path.join(__dirname, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
};

// Root Configs
write('pnpm-workspace.yaml', `
packages:
  - 'apps/*'
  - 'packages/*'
`);
write('package.json', JSON.stringify({
  name: "ai-browser-copilot",
  private: true,
  scripts: {
    build: "turbo run build",
    dev: "turbo run dev --parallel",
    lint: "turbo run lint"
  },
  devDependencies: {
    turbo: "latest"
  }
}, null, 2));

// Shared Package
write('packages/shared/package.json', JSON.stringify({
  name: "@copilot/shared",
  version: "1.0.0",
  main: "./src/index.ts",
  types: "./src/index.ts",
  dependencies: { "zod": "^3.22.4" },
  devDependencies: { typescript: "^5.0.0" }
}, null, 2));

write('packages/shared/src/enums/modes.enum.ts', `
export enum WebsiteMode {
  YOUTUBE = 'YOUTUBE',
  ECOMMERCE = 'ECOMMERCE',
  DOCUMENTATION = 'DOCUMENTATION',
  ARTICLE = 'ARTICLE',
  RESEARCH = 'RESEARCH',
  STUDY = 'STUDY',
  UNKNOWN = 'UNKNOWN',
}
`);

write('packages/shared/src/types/api.ts', `
import { WebsiteMode } from '../enums/modes.enum';

export interface AnalyzeRequest {
  url: string;
  title: string;
  textContent: string;
  metadata?: Record<string, any>;
}

export interface AnalyzeResponse {
  mode: WebsiteMode;
  summary?: string;
  data?: Record<string, any>;
}

export interface ChatRequest {
  url: string;
  mode: WebsiteMode;
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  context: string;
}

export interface ChatResponse {
  response: string;
}
`);

write('packages/shared/src/schemas/validation.ts', `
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
`);

write('packages/shared/src/types/models.ts', `
export interface BaseContent {
  id: string;
  url: string;
  title: string;
}
`);

write('packages/shared/src/index.ts', `
export * from './enums/modes.enum';
export * from './types/models';
export * from './types/api';
export * from './schemas/validation';
`);

console.log("Shared package initialized.");
