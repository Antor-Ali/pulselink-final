import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(100),
  message: z.string().trim().min(5, "Message must be at least 5 characters").max(300),
  published: z.boolean().optional().default(true),
});

export const updateAnnouncementSchema = z
  .object({
    title: z.string().trim().min(3).max(100).optional(),
    message: z.string().trim().min(5).max(300).optional(),
    published: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });
