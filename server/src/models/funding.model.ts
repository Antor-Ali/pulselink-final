import { Schema, Types, model } from "mongoose";

export const FUNDING_STATUSES = ["pending", "paid", "failed", "canceled"] as const;
export type FundingStatus = (typeof FUNDING_STATUSES)[number];

export interface IFunding {
  user: Types.ObjectId;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  status: FundingStatus;
  paymentMethod: "sslcommerz" | "demo";
  transactionId: string;
  gatewaySessionKey?: string;
  bankTransactionId?: string;
  validationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const fundingSchema = new Schema<IFunding>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    amount: { type: Number, required: true, min: 10 },
    currency: { type: String, default: "BDT" },
    status: { type: String, enum: FUNDING_STATUSES, default: "pending", index: true },
    paymentMethod: { type: String, enum: ["sslcommerz", "demo"], default: "demo" },
    transactionId: { type: String, required: true, unique: true, index: true },
    gatewaySessionKey: { type: String, default: "" },
    bankTransactionId: { type: String, default: "" },
    validationId: { type: String, default: "" },
  },
  { timestamps: true },
);

fundingSchema.index({ status: 1, createdAt: -1 });

export const Funding = model<IFunding>("Funding", fundingSchema);
