// ─── Configuration (loaded from env vars) ────────────────────────────
import { z } from "zod";

const envSchema = z.object({
  DEEPGRAM_API_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  ELEVENLABS_API_KEY: z.string().min(1).optional(),
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),
  CALENDLY_API_KEY: z.string().optional(),
  HUBSPOT_API_KEY: z.string().optional(),
  PORT: z.coerce.number().default(3001),
  BUSINESS_NAME: z.string().default("Auria Client Business"),
  BUSINESS_HOURS: z.string().default("Mon-Fri 8am-5pm, Sat 9am-12pm"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

export type Config = z.infer<typeof envSchema>;

let _config: Config | null = null;

export function loadConfig(): Config {
  if (_config) return _config;
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.warn("⚠️  Config validation issues:", result.error.flatten().fieldErrors);
    // Return defaults for missing values
    _config = envSchema.parse({
      ...process.env,
      DEEPGRAM_API_KEY: process.env.DEEPGRAM_API_KEY || "",
      OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
      ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY || "",
    });
    return _config!;
  }
  _config = result.data;
  return _config;
}

/** Check if we have enough config to run the full stack */
export function hasFullStack(): boolean {
  const c = loadConfig();
  return !!(c.OPENAI_API_KEY && c.DEEPGRAM_API_KEY && c.ELEVENLABS_API_KEY);
}