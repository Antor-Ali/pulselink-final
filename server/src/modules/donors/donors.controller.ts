import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { searchDonorsQuerySchema } from "./donors.validation";
import * as donorsService from "./donors.service";

export const search = asyncHandler(async (req: Request, res: Response) => {
  const filters = searchDonorsQuerySchema.parse(req.query);
  const donors = await donorsService.searchDonors(filters);
  res.json({ success: true, data: { donors, total: donors.length } });
});
