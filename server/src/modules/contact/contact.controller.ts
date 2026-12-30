import type { Request, Response } from "express";
import { ContactMessage } from "../../models/contactMessage.model";
import { asyncHandler } from "../../utils/asyncHandler";
import { contactSchema } from "./contact.validation";

export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const input = contactSchema.parse(req.body);
  await ContactMessage.create(input);
  res.status(201).json({
    success: true,
    message: "Thank you for reaching out. Our community team will get back to you soon.",
  });
});
