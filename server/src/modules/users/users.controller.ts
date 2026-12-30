import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  listUsersQuerySchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from "./users.validation";
import * as usersService from "./users.service";

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const query = listUsersQuerySchema.parse(req.query);
  const result = await usersService.listUsers(query as Record<string, unknown>);
  res.json({ success: true, data: result });
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = updateUserStatusSchema.parse(req.body);
  const user = await usersService.setUserStatus(req.authUser!.id, req.params.id as string, status);
  res.json({
    success: true,
    message: status === "blocked" ? `${user.name} has been blocked.` : `${user.name} is active again.`,
    data: { user },
  });
});

export const updateRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = updateUserRoleSchema.parse(req.body);
  const user = await usersService.setUserRole(req.authUser!.id, req.params.id as string, role);
  res.json({
    success: true,
    message: `${user.name} is now ${
      role === "admin" ? "an admin" : role === "volunteer" ? "a volunteer" : "a donor"
    }.`,
    data: { user },
  });
});
