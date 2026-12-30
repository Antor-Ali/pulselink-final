import { z } from "zod";

export const chatRequestSchema = z.object({
  message: z.string().trim().min(2, "Ask a question about blood donation").max(600),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1500),
      }),
    )
    .max(8)
    .optional()
    .default([]),
});

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
