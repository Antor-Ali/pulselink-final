import { Schema, Types, model } from "mongoose";
import { BLOOD_GROUPS } from "../utils/serializers";

export const DONATION_STATUSES = ["pending", "inprogress", "done", "canceled"] as const;
export type DonationStatus = (typeof DONATION_STATUSES)[number];

export interface IDonationRequest {
  requester: Types.ObjectId;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: (typeof BLOOD_GROUPS)[number];
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donor?: Types.ObjectId | null;
  donorName?: string;
  donorEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const donationRequestSchema = new Schema<IDonationRequest>(
  {
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    requesterName: { type: String, required: true, trim: true },
    requesterEmail: { type: String, required: true, lowercase: true, trim: true },
    recipientName: { type: String, required: true, trim: true, maxlength: 100 },
    recipientDistrict: { type: String, required: true, trim: true, index: true },
    recipientUpazila: { type: String, required: true, trim: true },
    hospitalName: { type: String, required: true, trim: true, maxlength: 160 },
    fullAddress: { type: String, required: true, trim: true, maxlength: 240 },
    bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS, index: true },
    donationDate: { type: String, required: true },
    donationTime: { type: String, required: true },
    requestMessage: { type: String, required: true, trim: true, maxlength: 1500 },
    donationStatus: {
      type: String,
      enum: DONATION_STATUSES,
      default: "pending",
      index: true,
    },
    donor: { type: Schema.Types.ObjectId, ref: "User", default: null },
    donorName: { type: String, default: "" },
    donorEmail: { type: String, default: "" },
  },
  { timestamps: true },
);

donationRequestSchema.index({ donationStatus: 1, createdAt: -1 });
donationRequestSchema.index({ requester: 1, createdAt: -1 });

export const DonationRequest = model<IDonationRequest>("DonationRequest", donationRequestSchema);
