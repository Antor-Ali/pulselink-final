import { DonationRequest, type DonationStatus } from "../../models/donationRequest.model";
import type { AuthUser } from "../../types/express";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import {
  createDonationRequestSchema,
  updateDonationRequestSchema,
  volunteerUpdateSchema,
  type CreateDonationRequestInput,
} from "./donationRequests.validation";

interface ListOptions {
  status?: DonationStatus;
  page?: number;
  limit?: number;
}

function publicProjection(request: Record<string, unknown>) {
  return {
    _id: request._id,
    recipientName: request.recipientName,
    recipientDistrict: request.recipientDistrict,
    recipientUpazila: request.recipientUpazila,
    hospitalName: request.hospitalName,
    bloodGroup: request.bloodGroup,
    donationDate: request.donationDate,
    donationTime: request.donationTime,
    donationStatus: request.donationStatus,
    createdAt: request.createdAt,
  };
}

export async function createDonationRequest(user: AuthUser, input: CreateDonationRequestInput) {
  const parsed = createDonationRequestSchema.parse(input);
  const request = await DonationRequest.create({
    ...parsed,
    requester: user.id,
    requesterName: user.name,
    requesterEmail: user.email,
    donationStatus: "pending",
  });
  return request;
}

export async function listMyRequests(userId: string, options: ListOptions) {
  const { page, limit, skip } = parsePagination(options, 6, 50);
  const filter: Record<string, unknown> = { requester: userId };
  if (options.status) filter.donationStatus = options.status;

  const [requests, total] = await Promise.all([
    DonationRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    DonationRequest.countDocuments(filter),
  ]);

  return { requests, meta: buildPaginationMeta(total, page, limit) };
}

export async function listAllRequests(options: ListOptions) {
  const { page, limit, skip } = parsePagination(options, 6, 50);
  const filter: Record<string, unknown> = {};
  if (options.status) filter.donationStatus = options.status;

  const [requests, total] = await Promise.all([
    DonationRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    DonationRequest.countDocuments(filter),
  ]);

  return { requests, meta: buildPaginationMeta(total, page, limit) };
}

export async function listPublicRequests(options: ListOptions) {
  const { page, limit, skip } = parsePagination(options, 30, 50);
  const filter: { donationStatus: "pending" } = { donationStatus: "pending" };
  const [requests, total] = await Promise.all([
    DonationRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    DonationRequest.countDocuments(filter),
  ]);

  return {
    requests: requests.map((request) =>
      publicProjection(request as unknown as Record<string, unknown>),
    ),
    meta: buildPaginationMeta(total, page, limit),
  };
}

export async function getDonationRequestById(id: string) {
  const request = await DonationRequest.findById(id);
  if (!request) throw new ApiError(404, "Donation request not found.");
  return request;
}

export async function updateDonationRequest(
  actor: AuthUser,
  requestId: string,
  body: Record<string, unknown>,
) {
  const existing = await DonationRequest.findById(requestId);
  if (!existing) throw new ApiError(404, "Donation request not found.");

  if (actor.role === "volunteer") {
    const unexpectedKeys = Object.keys(body).filter((key) => key !== "donationStatus");
    if (unexpectedKeys.length > 0) {
      throw new ApiError(
        403,
        "Volunteers can only update the donation status. Other request details are read-only.",
      );
    }
    const { donationStatus } = volunteerUpdateSchema.parse(body);
    existing.donationStatus = donationStatus;
    await existing.save();
    return existing;
  }

  const isOwner = String(existing.requester) === actor.id;
  if (!isOwner && actor.role !== "admin") {
    throw new ApiError(403, "You can only manage donation requests that you created.");
  }

  const parsed = updateDonationRequestSchema.parse(body);

  if (parsed.donationStatus && parsed.donationStatus !== existing.donationStatus) {
    const validTransition =
      existing.donationStatus === "inprogress" &&
      (parsed.donationStatus === "done" || parsed.donationStatus === "canceled");
    if (!validTransition) {
      throw new ApiError(
        400,
        "Donation status can only move from in-progress to done or canceled.",
      );
    }
    existing.donationStatus = parsed.donationStatus;
  }

  const editableFields = [
    "recipientName",
    "recipientDistrict",
    "recipientUpazila",
    "hospitalName",
    "fullAddress",
    "bloodGroup",
    "donationDate",
    "donationTime",
    "requestMessage",
  ] as const;

  for (const field of editableFields) {
    if (parsed[field] !== undefined) {
      (existing as unknown as Record<string, unknown>)[field] = parsed[field];
    }
  }

  await existing.save();
  return existing;
}

export async function donateToRequest(actor: AuthUser, requestId: string) {
  const existing = await DonationRequest.findById(requestId);
  if (!existing) throw new ApiError(404, "Donation request not found.");

  if (String(existing.requester) === actor.id) {
    throw new ApiError(400, "You cannot pledge to donate to your own request.");
  }
  if (existing.donationStatus !== "pending") {
    throw new ApiError(409, "This request is no longer open for a new donor.");
  }

  existing.donationStatus = "inprogress";
  existing.donor = actor.id as unknown as typeof existing.donor;
  existing.donorName = actor.name;
  existing.donorEmail = actor.email;
  await existing.save();
  return existing;
}

export async function deleteDonationRequest(actor: AuthUser, requestId: string) {
  const existing = await DonationRequest.findById(requestId);
  if (!existing) throw new ApiError(404, "Donation request not found.");

  const isOwner = String(existing.requester) === actor.id;
  if (!isOwner && actor.role !== "admin") {
    throw new ApiError(403, "You can only delete donation requests that you created.");
  }

  await existing.deleteOne();
}
