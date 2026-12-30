import type { NextFunction, Request, RequestHandler, Response } from "express";
import { User, type UserRole } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { verifyAuthToken } from "../utils/jwt";

/** Verifies the Bearer JWT and loads the latest user record from MongoDB. */
export const requireAuth: RequestHandler = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new ApiError(401, "Authentication required. Please log in.");
    }

    let payload;
    try {
      payload = verifyAuthToken(token);
    } catch {
      throw new ApiError(401, "Your session has expired or is invalid. Please log in again.");
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      throw new ApiError(401, "This account no longer exists.");
    }

    req.authUser = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      status: user.status as "active" | "blocked",
    };
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.authUser) {
      next(new ApiError(401, "Authentication required."));
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      next(new ApiError(403, "You do not have permission to perform this action."));
      return;
    }
    next();
  };

export const requireActive: RequestHandler = (req, _res, next) => {
  if (!req.authUser) {
    next(new ApiError(401, "Authentication required."));
    return;
  }
  if (req.authUser.status === "blocked") {
    next(new ApiError(403, "Your account is blocked. Please contact support for help."));
    return;
  }
  next();
};
