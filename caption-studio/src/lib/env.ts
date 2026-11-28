import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  MONGODB_URI: z.string().trim().optional(),
  MONGODB_DB: z.string().trim().min(1).default("caption_studio"),
  SESSION_SECRET: z.string().optional(),
  COOKIE_SECURE: z.enum(["true", "false"]).optional(),
  VERCEL: z.string().optional(),
  TRUST_PROXY: z.enum(["true", "false"]).default("false"),
  ALLOWED_ORIGINS: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  OPENROUTER_API_KEY: z.string().optional(),
  YOUTUBE_ACCESS_TOKEN: z.string().optional(),
  INSTAGRAM_ACCESS_TOKEN: z.string().optional(),
  INSTAGRAM_IG_USER_ID: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_REDIRECT_URI: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_CURRENCY: z.enum(["INR", "USD"]).default("INR"),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  REDIS_URL: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema> & {
  resolvedSessionSecret: string;
  resolvedMongoUri: string;
  isCookieSecure: boolean;
  trustProxy: boolean;
  allowedOrigins: string[];
};

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and caches server-side environment variables.
 * Enforces strong production secrets and database URI when NODE_ENV === "production".
 */
export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }

  const data = parsed.data;
  const isProd = data.NODE_ENV === "production";

  const sessionSecret = data.SESSION_SECRET?.trim() ?? "";
  if (sessionSecret.length < 16) {
    if (isProd) {
      throw new Error(
        "SESSION_SECRET must be set to at least 16 characters in production."
      );
    }
  }

  const mongoUri = data.MONGODB_URI?.trim() ?? "";
  if (!mongoUri && isProd) {
    throw new Error("MONGODB_URI must be set in production.");
  }

  const allowedOrigins = (data.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  cachedEnv = {
    ...data,
    resolvedSessionSecret:
      sessionSecret.length >= 16
        ? sessionSecret
        : "caption-studio-local-dev-secret-change-me",
    resolvedMongoUri: mongoUri || "mongodb://127.0.0.1:27017",
    isCookieSecure: data.COOKIE_SECURE === "true" || data.VERCEL === "1",
    trustProxy: data.TRUST_PROXY === "true",
    allowedOrigins,
  };

  return cachedEnv;
}
