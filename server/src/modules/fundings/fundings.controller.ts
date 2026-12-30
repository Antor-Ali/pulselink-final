import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { initiateFundingSchema, listFundingsQuerySchema } from "./fundings.validation";
import * as fundingsService from "./fundings.service";

function callbackPayload(req: Request): Record<string, unknown> {
  return { ...(req.query as Record<string, unknown>), ...((req.body ?? {}) as Record<string, unknown>) };
}

export const initiate = asyncHandler(async (req: Request, res: Response) => {
  const input = initiateFundingSchema.parse(req.body);
  const result = await fundingsService.initiateFunding(req.authUser!, input);
  res.status(201).json({
    success: true,
    message: result.demo
      ? "Thank you for supporting PulseLink."
      : "Redirecting you to the secure SSLCommerz checkout.",
    data: result,
  });
});

export const listFundings = asyncHandler(async (req: Request, res: Response) => {
  const query = listFundingsQuerySchema.parse(req.query);
  const result = await fundingsService.listFundings(query as Record<string, unknown>);
  res.json({ success: true, data: result });
});

export const paymentSuccess = asyncHandler(async (req: Request, res: Response) => {
  const payload = callbackPayload(req);
  const transactionId = String(payload.tran_id ?? "");
  const validationId = String(payload.val_id ?? "");

  try {
    if (!transactionId || !validationId) {
      throw new Error("Missing transaction identifiers from SSLCommerz callback.");
    }
    await fundingsService.confirmFunding(transactionId, validationId);
    res.redirect(302, fundingsService.buildPaymentRedirect({ outcome: "success", transactionId }));
  } catch (error) {
    console.error("[fundings] Payment success callback could not be verified:", error);
    res.redirect(302, fundingsService.buildPaymentRedirect({ outcome: "failed", transactionId }));
  }
});

export const paymentFailed = asyncHandler(async (req: Request, res: Response) => {
  const transactionId = String(callbackPayload(req).tran_id ?? "");
  await fundingsService.markFundingFailed(transactionId, "failed");
  res.redirect(302, fundingsService.buildPaymentRedirect({ outcome: "failed", transactionId }));
});

export const paymentCanceled = asyncHandler(async (req: Request, res: Response) => {
  const transactionId = String(callbackPayload(req).tran_id ?? "");
  await fundingsService.markFundingFailed(transactionId, "canceled");
  res.redirect(302, fundingsService.buildPaymentRedirect({ outcome: "canceled", transactionId }));
});

export const paymentIpn = asyncHandler(async (req: Request, res: Response) => {
  const payload = callbackPayload(req);
  const transactionId = String(payload.tran_id ?? "");
  const validationId = String(payload.val_id ?? "");
  const status = String(payload.status ?? "").toUpperCase();

  try {
    if (transactionId && validationId && (status === "VALID" || status === "VALIDATED")) {
      await fundingsService.confirmFunding(transactionId, validationId);
    } else if (transactionId && (status === "FAILED" || status === "CANCELLED" || status === "CANCELED")) {
      await fundingsService.markFundingFailed(
        transactionId,
        status === "FAILED" ? "failed" : "canceled",
      );
    }
  } catch (error) {
    console.error("[fundings] IPN processing failed:", error);
  }

  res.status(200).json({ success: true });
});
