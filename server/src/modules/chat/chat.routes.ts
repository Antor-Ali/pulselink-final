import { Router } from "express";
import { chatLimiter } from "../../middlewares/rateLimit";
import * as chatController from "./chat.controller";

const router = Router();

router.post("/", chatLimiter, chatController.chat);

export default router;
