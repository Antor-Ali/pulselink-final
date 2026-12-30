import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import * as statsService from "./stats.service";

export const publicStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await statsService.getPublicStats();
  res.json({ success: true, data: { stats } });
});

export const dashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await statsService.getDashboardStats();
  res.json({ success: true, data: { stats } });
});
