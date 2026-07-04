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
