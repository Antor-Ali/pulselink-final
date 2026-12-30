import type { Request, Response } from "express";
import { Announcement } from "../../models/announcement.model";
import { ApiError } from "../../utils/ApiError";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
} from "./announcements.validation";

export const listPublicAnnouncements = asyncHandler(async (_req: Request, res: Response) => {
  const announcements = await Announcement.find({ published: true })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  res.json({ success: true, data: { announcements } });
});

export const listAllAnnouncements = asyncHandler(async (_req: Request, res: Response) => {
  const announcements = await Announcement.find({}).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { announcements } });
});

export const createAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const input = createAnnouncementSchema.parse(req.body);
  const announcement = await Announcement.create({
    ...input,
    createdBy: req.authUser!.id,
  });
  res.status(201).json({
    success: true,
    message: "Announcement published to the home page.",
    data: { announcement },
  });
});

export const updateAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const input = updateAnnouncementSchema.parse(req.body);
  const announcement = await Announcement.findByIdAndUpdate(
    String(req.params.id),
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );
  if (!announcement) throw new ApiError(404, "Announcement not found.");
  res.json({ success: true, message: "Announcement updated.", data: { announcement } });
});

export const deleteAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const announcement = await Announcement.findByIdAndDelete(String(req.params.id));
  if (!announcement) throw new ApiError(404, "Announcement not found.");
  res.json({ success: true, message: "Announcement removed." });
});
