import { Router } from "express";
import { publicFormLimiter } from "../../middlewares/rateLimit";
import * as contactController from "./contact.controller";

const router = Router();

router.post("/", publicFormLimiter, contactController.sendMessage);

export default router;
