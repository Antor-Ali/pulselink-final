import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  createDonationRequestSchema,
  listDonationRequestsQuerySchema,
} from "./donationRequests.validation";
import * as donationService from "./donationRequests.service";

function requestId(req: Request): string {
  return String(req.params.id);
}

export const createRequest = asyncHandler(async (req: Request, res: Response) => {
  const input = createDonationRequestSchema.parse(req.body);
  const request = await donationService.createDonationRequest(req.authUser!, input);
  res.status(201).json({
    success: true,
    message: "Your blood donation request is now live.",
    data: { request },
  });
});

export const listMyRequests = asyncHandler(async (req: Request, res: Response) => {
  const query = listDonationRequestsQuerySchema.parse(req.query);
  const result = await donationService.listMyRequests(req.authUser!.id, query);
  res.json({ success: true, data: result });
});

export const listAllRequests = asyncHandler(async (req: Request, res: Response) => {
  const query = listDonationRequestsQuerySchema.parse(req.query);
  const result = await donationService.listAllRequests(query);
  res.json({ success: true, data: result });
});

export const listPublicRequests = asyncHandler(async (req: Request, res: Response) => {
  const query = listDonationRequestsQuerySchema.parse(req.query);
  const result = await donationService.listPublicRequests(query);
  res.json({ success: true, data: result });
});

export const getRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await donationService.getDonationRequestById(requestId(req));
  res.json({ success: true, data: { request } });
});

export const updateRequest = asyncHandler(async (req: Request, res: Response) => {
  const request = await donationService.updateDonationRequest(
    req.authUser!,
    requestId(req),
    (req.body ?? {}) as Record<string, unknown>,
  );
  res.json({ success: true, message: "Donation request updated.", data: { request } });
});

export const donate = asyncHandler(async (req: Request, res: Response) => {
  const request = await donationService.donateToRequest(req.authUser!, requestId(req));
  res.json({
    success: true,
    message: "Thank you. You are now listed as the donor for this request.",
    data: { request },
  });
});

export const removeRequest = asyncHandler(async (req: Request, res: Response) => {
  await donationService.deleteDonationRequest(req.authUser!, requestId(req));
  res.json({ success: true, message: "Donation request deleted." });
});
