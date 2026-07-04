import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { WebsiteMode } from "@copilot/shared";
import { env } from "../config/env";

export class AIService {
  private model: ChatGoogleGenerativeAI;

  constructor() {
    this.model = new ChatGoogleGenerativeAI({
      apiKey: env.GEMINI_API_KEY,
      model: "gemini-2.5-flash",
      temperature: 0.2,
    });
  }

  async analyzeContext(
    title: string,
    textContent: string
  ): Promise<WebsiteMode> {
    const prompt = `
You are an AI website classifier.

Classify the webpage into EXACTLY one of these modes:

${Object.values(WebsiteMode).join(", ")}

Title:
${title}

Content:
${textContent.substring(0, 1000)}

Return ONLY the mode name.
`;

    const response = await this.model.invoke(prompt);

    const result = response.content
      .toString()
      .trim()
      .toUpperCase() as WebsiteMode;

    if (Object.values(WebsiteMode).includes(result)) {
      return result;
    }

    return WebsiteMode.UNKNOWN;
  }

  async generateSummary(
    mode: WebsiteMode,
    textContent: string
  ): Promise<string> {
    const prompt = `
You are an expert AI assistant.

Website Type:
${mode}

Generate:

# Summary

## Key Points

## Important Information

## Actionable Insights

Content:

${textContent.substring(0, 6000)}
`;

    const response = await this.model.invoke(prompt);

    return response.content.toString();
  }

  async chat(
    mode: WebsiteMode,
    context: string,
    history: any[],
    message: string
  ): Promise<string> {
    const conversation = history
      .map((item) => `${item.role}: ${item.content}`)
      .join("\n");

    const prompt = `
You are an AI Copilot.

Website Type:
${mode}

Page Context:

${context.substring(0, 6000)}

Conversation History:

${conversation}

User:
${message}

Assistant:
`;

    const response = await this.model.invoke(prompt);

    return response.content.toString();
  }
}

export const aiService = new AIService();