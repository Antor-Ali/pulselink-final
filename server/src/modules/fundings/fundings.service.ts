import { randomBytes } from "node:crypto";
import { env } from "../../config/env";
import { Funding } from "../../models/funding.model";
import type { AuthUser } from "../../types/express";
import { ApiError } from "../../utils/ApiError";
import { buildPaginationMeta, parsePagination } from "../../utils/pagination";
import { initiateSslcommerzPayment, validateSslcommerzPayment } from "./sslcommerz";
import type { InitiateFundingInput } from "./fundings.validation";

function clientFundingUrl(params: Record<string, string>) {
  return `${env.CLIENT_URL}/dashboard/funding?${new URLSearchParams(params).toString()}`;
}

export async function initiateFunding(user: AuthUser, input: InitiateFundingInput) {
  const amount = Math.round(input.amount * 100) / 100;
  const transactionId = `PL-${Date.now()}-${randomBytes(4).toString("hex").toUpperCase()}`;

  if (env.PAYMENT_MODE === "demo") {
    await Funding.create({
      user: user.id,
      userName: user.name,
      userEmail: user.email,
      amount,
      currency: "BDT",
      status: "paid",
      paymentMethod: "demo",
      transactionId,
      bankTransactionId: `DEMO-${randomBytes(4).toString("hex").toUpperCase()}`,
      validationId: "DEMO-VALIDATION",
    });

    return {
      demo: true,
      transactionId,
      redirectUrl: clientFundingUrl({ payment: "success", tran_id: transactionId }),
    };
  }

  const funding = await Funding.create({
    user: user.id,
    userName: user.name,
    userEmail: user.email,
    amount,
    currency: "BDT",
    status: "pending",
    paymentMethod: "sslcommerz",
    transactionId,
  });

  try {
    const session = await initiateSslcommerzPayment({
      transactionId,
      amount,
      customerName: user.name,
      customerEmail: user.email,
    });
    funding.gatewaySessionKey = session.sessionKey;
    await funding.save();

    return {
      demo: false,
      transactionId,
      redirectUrl: session.gatewayUrl,
    };
  } catch (error) {
    funding.status = "failed";
    await funding.save();
    throw error;
  }
}

/** Validates a payment with SSLCommerz and flips the funding record to paid (idempotent). */
export async function confirmFunding(transactionId: string, validationId: string) {
  const funding = await Funding.findOne({ transactionId });
  if (!funding) throw new ApiError(404, "Funding transaction not found.");
  if (funding.status === "paid") return funding;

  const validation = await validateSslcommerzPayment(validationId);
  const validStatus = validation.status === "VALID" || validation.status === "VALIDATED";
  const paidAmount = Number(validation.amount);

  if (
    !validStatus ||
    (validation.tran_id && validation.tran_id !== transactionId) ||
    !Number.isFinite(paidAmount) ||
    Math.abs(paidAmount - funding.amount) > 0.01
  ) {
    throw new ApiError(400, "SSLCommerz could not verify this payment.");
  }

  funding.status = "paid";
  funding.validationId = validationId;
  funding.bankTransactionId = validation.bank_tran_id || "";
  await funding.save();
  return funding;
}

export async function markFundingFailed(transactionId: string, status: "failed" | "canceled") {
  if (!transactionId) return;
  await Funding.updateOne(
    { transactionId, status: "pending" },
    { $set: { status } },
  );
}

export async function listFundings(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query, 8, 50);
  const filter = { status: "paid" as const };

  const [fundings, totalCount, totals] = await Promise.all([
    Funding.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Funding.countDocuments(filter),
    Funding.aggregate<{ _id: null; totalAmount: number }>([
      { $match: filter },
      { $group: { _id: null, totalAmount: { $sum: "$amount" } } },
    ]),
  ]);

  const totalAmount = totals[0]?.totalAmount ?? 0;

  return {
    fundings: fundings.map((funding) => ({
      _id: funding._id,
      userName: funding.userName,
      userEmail: funding.userEmail,
      amount: funding.amount,
      currency: funding.currency,
      status: funding.status,
      paymentMethod: funding.paymentMethod,
      transactionId: funding.transactionId,
      createdAt: funding.createdAt,
    })),
    meta: {
      ...buildPaginationMeta(totalCount, page, limit),
      totalAmount,
      averageAmount: totalCount > 0 ? Math.round((totalAmount / totalCount) * 100) / 100 : 0,
    },
  };
}

export function buildPaymentRedirect(params: {
  outcome: "success" | "failed" | "canceled";
  transactionId?: string;
}) {
  if (params.outcome === "success") {
    return clientFundingUrl({ payment: "success", tran_id: params.transactionId || "" });
  }
  return clientFundingUrl({
    payment: "failed",
    reason: params.outcome,
    tran_id: params.transactionId || "",
  });
}
