import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as statsController from "./stats.controller";

const router = Router();

router.get("/public", statsController.publicStats);
router.get("/dashboard", requireAuth, requireRole("admin", "volunteer"), statsController.dashboardStats);

export default router;
