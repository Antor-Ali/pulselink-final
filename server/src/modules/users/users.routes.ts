import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as usersController from "./users.controller";

const router = Router();

router.use(requireAuth, requireRole("admin"));
router.get("/", usersController.listUsers);
router.patch("/:id/status", usersController.updateStatus);
router.patch("/:id/role", usersController.updateRole);

export default router;
