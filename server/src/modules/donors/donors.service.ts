import { User } from "../../models/user.model";
import { serializeDonor } from "../../utils/serializers";
import type { SearchDonorsQuery } from "./donors.validation";

export async function searchDonors(filters: SearchDonorsQuery) {
  const query: Record<string, unknown> = { status: "active" };
  if (filters.bloodGroup) query.bloodGroup = filters.bloodGroup;
  if (filters.district) query.district = filters.district;
  if (filters.upazila) query.upazila = filters.upazila;

  const donors = await User.find(query)
    .sort({ bloodGroup: 1, district: 1, upazila: 1, name: 1 })
    .limit(100)
    .lean();

  return donors.map((donor) => serializeDonor(donor as unknown as Record<string, unknown>));
}
