import { z } from "zod";
import { BLOOD_GROUPS } from "../../utils/serializers";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  avatar: z.string().trim().url("Avatar must be a valid URL").optional(),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Choose a valid blood group" }),
  district: z.string().trim().min(2, "Choose your district").max(60),
  upazila: z.string().trim().min(2, "Choose your upazila").max(80),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80).optional(),
    avatar: z.string().trim().url("Avatar must be a valid URL").optional(),
    bloodGroup: z.enum(BLOOD_GROUPS).optional(),
    district: z.string().trim().min(2, "Choose your district").max(60).optional(),
    upazila: z.string().trim().min(2, "Choose your upazila").max(80).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one profile field to update",
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
