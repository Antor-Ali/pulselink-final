import { z } from "zod";
import { BLOOD_GROUPS } from "../../utils/serializers";
import { DONATION_STATUSES } from "../../models/donationRequest.model";

const dateField = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid donation date")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "Use a valid donation date");

const timeField = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a valid donation time");

const requestFields = {
  recipientName: z.string().trim().min(2, "Recipient name is required").max(100),
  recipientDistrict: z.string().trim().min(2, "Recipient district is required").max(60),
  recipientUpazila: z.string().trim().min(2, "Recipient upazila is required").max(80),
  hospitalName: z.string().trim().min(2, "Hospital name is required").max(160),
  fullAddress: z.string().trim().min(5, "Add a clearer address line").max(240),
  bloodGroup: z.enum(BLOOD_GROUPS, { message: "Choose a valid blood group" }),
  donationDate: dateField,
  donationTime: timeField,
  requestMessage: z
    .string()
    .trim()
    .min(10, "Tell donors a little more about why this request matters")
    .max(1500, "Request message must be under 1500 characters"),
};

export const createDonationRequestSchema = z.object(requestFields);

export const updateDonationRequestSchema = z
  .object({
    recipientName: requestFields.recipientName.optional(),
    recipientDistrict: requestFields.recipientDistrict.optional(),
    recipientUpazila: requestFields.recipientUpazila.optional(),
    hospitalName: requestFields.hospitalName.optional(),
    fullAddress: requestFields.fullAddress.optional(),
    bloodGroup: requestFields.bloodGroup.optional(),
    donationDate: requestFields.donationDate.optional(),
    donationTime: requestFields.donationTime.optional(),
    requestMessage: requestFields.requestMessage.optional(),
    donationStatus: z.enum(DONATION_STATUSES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const volunteerUpdateSchema = z.object({
  donationStatus: z.enum(DONATION_STATUSES),
});

export const listDonationRequestsQuerySchema = z.object({
  status: z.enum(DONATION_STATUSES).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export type CreateDonationRequestInput = z.infer<typeof createDonationRequestSchema>;
export type UpdateDonationRequestInput = z.infer<typeof updateDonationRequestSchema>;
