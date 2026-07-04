const fs = require('fs');
const path = require('path');

const write = (relPath, content) => {
  const fullPath = path.join(__dirname, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
};

write('apps/backend/package.json', JSON.stringify({
  name: "backend",
  version: "1.0.0",
  main: "dist/index.js",
  scripts: {
    build: "tsc",
    start: "node dist/index.js",
    dev: "ts-node-dev --respawn src/index.ts"
  },
  dependencies: {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@langchain/openai": "^0.0.14",
    "langchain": "^0.1.12",
    "@copilot/shared": "workspace:*",
    "zod": "^3.22.4"
  },
  devDependencies: {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.0",
    "typescript": "^5.0.0",
    "ts-node-dev": "^2.0.0"
  }
}, null, 2));

write('apps/backend/tsconfig.json', JSON.stringify({
  compilerOptions: {
    target: "ES2022",
    module: "CommonJS",
    moduleResolution: "node",
    strict: true,
    esModuleInterop: true,
    skipLibCheck: true,
    forceConsistentCasingInFileNames: true,
    outDir: "./dist"
  },
  include: ["src/**/*"]
}, null, 2));

write('apps/backend/src/config/env.ts', `
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  OPENAI_API_KEY: z.string().min(1, "OpenAI API Key is required"),
});

export const env = envSchema.parse(process.env);
`);

write('apps/backend/src/services/ai.service.ts', `
import { ChatOpenAI } from "@langchain/openai";
import { env } from "../config/env";
import { WebsiteMode } from "@copilot/shared";

// Make provider easily replaceable by wrapping it
export class AIService {
  private model: ChatOpenAI;

  constructor() {
    this.model = new ChatOpenAI({
      openAIApiKey: env.OPENAI_API_KEY,
      modelName: "gpt-4-turbo-preview", // or gpt-3.5-turbo
      temperature: 0.2,
    });
  }

  async analyzeContext(title: string, textContent: string): Promise<WebsiteMode> {
    const prompt = \`You are an AI context classifier. Classify the following page into one of these modes:
    \${Object.values(WebsiteMode).join(', ')}.
    Title: \${title}
    Snippet: \${textContent.substring(0, 500)}
    Return ONLY the exact mode name.\`;

    const res = await this.model.invoke(prompt);
    const content = res.content.toString().trim().toUpperCase() as WebsiteMode;
    
    if (Object.values(WebsiteMode).includes(content)) {
      return content;
    }
    return WebsiteMode.UNKNOWN;
  }

  async generateSummary(mode: WebsiteMode, textContent: string): Promise<string> {
    const prompt = \`You are a summarization assistant for \${mode}.
    Provide a detailed, markdown-formatted summary of the following text:
    \${textContent.substring(0, 3000)}\`;
    
    const res = await this.model.invoke(prompt);
    return res.content.toString();
  }

  async chat(mode: WebsiteMode, context: string, history: any[], message: string): Promise<string> {
    const formattedHistory = history.map(h => \`\${h.role}: \${h.content}\`).join('\\n');
    const prompt = \`Context (\${mode}): \${context.substring(0, 3000)}
    History:
    \${formattedHistory}
    User: \${message}
    Assistant:\`;

    const res = await this.model.invoke(prompt);
    return res.content.toString();
  }
}

export const aiService = new AIService();
`);

write('apps/backend/src/controllers/context.controller.ts', `
import { Request, Response } from 'express';
import { AnalyzeRequestSchema } from '@copilot/shared';
import { aiService } from '../services/ai.service';

export const analyzeContext = async (req: Request, res: Response) => {
  try {
    const parsed = AnalyzeRequestSchema.parse(req.body);
    const mode = await aiService.analyzeContext(parsed.title, parsed.textContent);
    
    // Auto-generate summary based on mode
    let summary = '';
    if (mode !== 'UNKNOWN') {
      summary = await aiService.generateSummary(mode, parsed.textContent);
    }

    res.json({ mode, summary, data: {} });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Invalid request or AI failure" });
  }
};
`);

write('apps/backend/src/controllers/chat.controller.ts', `
import { Request, Response } from 'express';
import { ChatRequestSchema } from '@copilot/shared';
import { aiService } from '../services/ai.service';

export const chat = async (req: Request, res: Response) => {
  try {
    const parsed = ChatRequestSchema.parse(req.body);
    const response = await aiService.chat(parsed.mode, parsed.context, parsed.history, parsed.message);
    res.json({ response });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Chat failed" });
  }
};
`);

write('apps/backend/src/routes/v1/context.routes.ts', `
import { Router } from 'express';
import { analyzeContext } from '../../controllers/context.controller';

const router = Router();
router.post('/analyze', analyzeContext);

export default router;
`);

write('apps/backend/src/routes/v1/chat.routes.ts', `
import { Router } from 'express';
import { chat } from '../../controllers/chat.controller';

const router = Router();
router.post('/chat', chat);

export default router;
`);

write('apps/backend/src/routes/index.ts', `
import { Router } from 'express';
import contextRoutes from './v1/context.routes';
import chatRoutes from './v1/chat.routes';

const router = Router();

router.use('/', contextRoutes);
router.use('/', chatRoutes);
router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
`);

write('apps/backend/src/server.ts', `
import express from 'express';
import cors from 'cors';
import routes from './routes';

export const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', routes);
`);

write('apps/backend/src/index.ts', `
import { app } from './server';
import { env } from './config/env';

const port = env.PORT || 3000;

app.listen(port, () => {
  console.log(\`Backend running on port \${port}\`);
});
`);

console.log("Backend package initialized.");
