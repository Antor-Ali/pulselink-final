import type { HydratedDocument } from "mongoose";

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export interface PublicUserShape {
  _id: unknown;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/** Strips password and version keys from a user document. */
export function serializeUser(user: HydratedDocument<unknown> | Record<string, unknown>) {
  const source = user as Record<string, unknown>;
  const raw = typeof source.toObject === "function" ? source.toObject() : source;
  const { password: _password, __v: _version, ...safe } = raw as Record<string, unknown>;
  return safe;
}

/** Minimal public shape used on donor search results. */
export function serializeDonor(user: Record<string, unknown>) {
  return {
    _id: user._id,
    name: user.name,
    avatar: user.avatar,
    bloodGroup: user.bloodGroup,
    district: user.district,
    upazila: user.upazila,
    role: user.role,
  };
}
