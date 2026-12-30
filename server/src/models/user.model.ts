import { Schema, model } from "mongoose";
import { BLOOD_GROUPS } from "../utils/serializers";

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";

export interface IUser {
  name: string;
  email: string;
  password: string;
  avatar: string;
  bloodGroup: (typeof BLOOD_GROUPS)[number];
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    avatar: { type: String, required: true, trim: true },
    bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS },
    district: { type: String, required: true, trim: true },
    upazila: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["donor", "volunteer", "admin"],
      default: "donor",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "blocked"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true },
);

userSchema.index({ bloodGroup: 1, district: 1, upazila: 1, status: 1 });

export const User = model<IUser>("User", userSchema);
