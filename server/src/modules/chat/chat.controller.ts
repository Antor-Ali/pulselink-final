import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { chatRequestSchema } from "./chat.validation";
import * as chatService from "./chat.service";

export const chat = asyncHandler(async (req: Request, res: Response) => {
  const input = chatRequestSchema.parse(req.body);
  const result = await chatService.answerBloodDonationQuestion(input);
  res.json({
    success: true,
    data: {
      reply: result.reply,
      provider: result.provider,
      disclaimer: chatService.DISCLAIMER,
    },
  });
});
