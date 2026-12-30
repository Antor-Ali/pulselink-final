import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.validation";
import * as authService from "./auth.service";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const result = await authService.registerUser(input);
  res.status(201).json({
    success: true,
    message: "Welcome to PulseLink. Your donor account is ready.",
    data: result,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.loginUser(input);
  res.json({ success: true, message: "Logged in successfully.", data: result });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.getCurrentUser(req.authUser!.id);
  res.json({ success: true, data: { user } });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const input = updateProfileSchema.parse(req.body);
  const user = await authService.updateOwnProfile(req.authUser!.id, input);
  res.json({ success: true, message: "Profile updated successfully.", data: { user } });
});
