import { z } from "zod";
import { BLOOD_GROUPS } from "../../utils/serializers";

export const searchDonorsQuerySchema = z.object({
  bloodGroup: z.enum(BLOOD_GROUPS).optional(),
  district: z.string().trim().min(1).max(60).optional(),
  upazila: z.string().trim().min(1).max(80).optional(),
});

export type SearchDonorsQuery = z.infer<typeof searchDonorsQuerySchema>;
