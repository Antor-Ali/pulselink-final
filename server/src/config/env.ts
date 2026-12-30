import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z
  .object({
    PORT: z.coerce.number().int().positive().default(5000),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
    JWT_EXPIRES_IN: z.string().default("7d"),
    CLIENT_URL: z.string().url().default("http://localhost:3000"),
    CORS_ORIGINS: z.string().optional().default(""),
    PAYMENT_MODE: z.enum(["demo", "sslcommerz"]).default("demo"),
    SERVER_URL: z.string().url().default("http://localhost:5000"),
    SSLCOMMERZ_STORE_ID: z.string().optional().default(""),
    SSLCOMMERZ_STORE_PASSWORD: z.string().optional().default(""),
    SSLCOMMERZ_IS_SANDBOX: z
      .string()
      .optional()
      .default("true")
      .transform((value) => value.toLowerCase() !== "false"),
    GEMINI_API_KEY: z.string().optional().default(""),
    GEMINI_MODEL: z.string().optional().default("gemini-2.5-flash"),
    OPENAI_API_KEY: z.string().optional().default(""),
    OPENAI_MODEL: z.string().optional().default("gpt-4o-mini"),
    ADMIN_NAME: z.string().optional().default("PulseLink Admin"),
    ADMIN_EMAIL: z.string().email().optional().default("admin@pulselink.org"),
    ADMIN_PASSWORD: z.string().optional().default("Admin@12345"),
    SEED_DEMO_DATA: z
      .string()
      .optional()
      .default("false")
      .transform((value) => value.toLowerCase() === "true"),
  })
  .superRefine((data, ctx) => {
    if (
      data.PAYMENT_MODE === "sslcommerz" &&
      (!data.SSLCOMMERZ_STORE_ID || !data.SSLCOMMERZ_STORE_PASSWORD)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["PAYMENT_MODE"],
        message:
          "SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD are required when PAYMENT_MODE=sslcommerz",
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${details}`);
}

export const env = parsed.data;

export const corsOrigins = [
  "http://localhost:3001",
  env.CLIENT_URL,
  ...env.CORS_ORIGINS.split(",").map((origin) => origin.trim()),
].filter(Boolean);
