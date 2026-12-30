import { User, type UserRole, type UserStatus } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { serializeUser } from "../../utils/serializers";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listUsers(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 8, 50);
  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;
  if (query.role) filter.role = query.role;
  if (typeof query.search === "string" && query.search.trim()) {
    const pattern = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map((user) => serializeUser(user)),
    meta: buildPaginationMeta(total, page, limit),
  };
}

export async function setUserStatus(actorId: string, userId: string, status: UserStatus) {
  if (actorId === userId) {
    throw new ApiError(400, "You cannot block or unblock your own admin account.");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { status } },
    { returnDocument: "after", runValidators: true },
  );
  if (!user) throw new ApiError(404, "User not found.");
  return serializeUser(user);
}

export async function setUserRole(actorId: string, userId: string, role: UserRole) {
  if (actorId === userId) {
    throw new ApiError(400, "You cannot change your own role. Ask another admin to help.");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { role } },
    { returnDocument: "after", runValidators: true },
  );
  if (!user) throw new ApiError(404, "User not found.");
  return serializeUser(user);
}
