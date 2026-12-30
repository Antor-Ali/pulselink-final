import { Router } from "express";
import { requireActive, requireAuth, requireRole } from "../../middlewares/auth";
import * as controller from "./donationRequests.controller";

const router = Router();

router.get("/public", controller.listPublicRequests);
router.get("/my", requireAuth, controller.listMyRequests);
router.get("/", requireAuth, requireRole("admin", "volunteer"), controller.listAllRequests);
router.post(
  "/",
  requireAuth,
  requireActive,
  requireRole("donor", "admin"),
  controller.createRequest,
);
router.get("/:id", requireAuth, controller.getRequest);
router.patch("/:id/donate", requireAuth, requireActive, controller.donate);
router.patch("/:id", requireAuth, requireActive, controller.updateRequest);
router.delete(
  "/:id",
  requireAuth,
  requireActive,
  requireRole("donor", "admin"),
  controller.removeRequest,
);

export default router;
