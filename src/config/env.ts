import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string(),
  ANTHROPIC_API_KEY: z.string(),
  RESEND_API_KEY: z.string(),
  RESEND_FROM_EMAIL: z.string().email(),
  RESEND_WEBHOOK_SECRET: z.string().optional(),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  // We intentionally exit the process here. Running with invalid config in production
  // for a system handling student data is a critical security and reliability risk.
  console.error('❌ Invalid environment variables:', parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = {
  port: parseInt(parsedEnv.data.PORT),
  nodeEnv: parsedEnv.data.NODE_ENV,
  supabase: {
    url: parsedEnv.data.SUPABASE_URL,
    serviceRoleKey: parsedEnv.data.SUPABASE_SERVICE_ROLE_KEY,
  },
  anthropic: {
    apiKey: parsedEnv.data.ANTHROPIC_API_KEY,
  },
  resend: {
    apiKey: parsedEnv.data.RESEND_API_KEY,
    fromEmail: parsedEnv.data.RESEND_FROM_EMAIL,
    webhookSecret: parsedEnv.data.RESEND_WEBHOOK_SECRET,
  },
};
