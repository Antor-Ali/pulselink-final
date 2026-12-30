import { z } from "zod";

export const listUsersQuerySchema = z.object({
  status: z.enum(["active", "blocked"]).optional(),
  role: z.enum(["donor", "volunteer", "admin"]).optional(),
  search: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(["active", "blocked"]),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["donor", "volunteer", "admin"]),
});
