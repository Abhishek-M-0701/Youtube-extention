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
