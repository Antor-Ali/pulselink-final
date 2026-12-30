import bcrypt from "bcryptjs";
import { User } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";
import { signAuthToken } from "../../utils/jwt";
import { serializeUser } from "../../utils/serializers";
import type { LoginInput, RegisterInput, UpdateProfileInput } from "./auth.validation";

export function buildFallbackAvatar(name: string): string {
  return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=c81e3a,e85a4f,2e6f5e,d9a441&textColor=ffffff`;
}

function tokenFor(user: { _id: unknown; email: string; role: "donor" | "volunteer" | "admin" }) {
  return signAuthToken({
    userId: String(user._id),
    email: user.email,
    role: user.role,
  });
}

export async function registerUser(input: RegisterInput) {
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    avatar: input.avatar || buildFallbackAvatar(input.name),
    bloodGroup: input.bloodGroup,
    district: input.district,
    upazila: input.upazila,
    role: "donor",
    status: "active",
  });

  return { user: serializeUser(user), token: tokenFor(user) };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.password);
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password.");
  }

  return { user: serializeUser(user), token: tokenFor(user) };
}

export async function getCurrentUser(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }
  return serializeUser(user);
}

export async function updateOwnProfile(userId: string, input: UpdateProfileInput) {
  const updates: Record<string, unknown> = {};
  if (input.name !== undefined) updates.name = input.name;
  if (input.avatar !== undefined) updates.avatar = input.avatar;
  if (input.bloodGroup !== undefined) updates.bloodGroup = input.bloodGroup;
  if (input.district !== undefined) updates.district = input.district;
  if (input.upazila !== undefined) updates.upazila = input.upazila;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  );
  if (!user) {
    throw new ApiError(404, "User not found.");
  }
  return serializeUser(user);
}
