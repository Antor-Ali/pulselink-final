import { z } from "zod";

export const initiateFundingSchema = z.object({
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .min(10, "The minimum contribution is ৳10")
    .max(100000, "The maximum online contribution is ৳1,00,000"),
});

export const listFundingsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export type InitiateFundingInput = z.infer<typeof initiateFundingSchema>;
