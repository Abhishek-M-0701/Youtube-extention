import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("3000"),
  NODE_ENV: z.string().default("development"),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY_PLACEHOLDER"),
});

export const env = envSchema.parse(process.env);