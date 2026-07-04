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
