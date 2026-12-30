import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as controller from "./announcements.controller";

const router = Router();

router.get("/public", controller.listPublicAnnouncements);
router.use(requireAuth, requireRole("admin"));
router.get("/", controller.listAllAnnouncements);
router.post("/", controller.createAnnouncement);
router.patch("/:id", controller.updateAnnouncement);
router.delete("/:id", controller.deleteAnnouncement);

export default router;
