import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import { authLimiter } from "../../middlewares/rateLimit";
import * as authController from "./auth.controller";

const router = Router();

router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);
router.get("/me", requireAuth, authController.me);
router.patch("/me", requireAuth, authController.updateMe);

export default router;
