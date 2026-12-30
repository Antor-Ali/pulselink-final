import { DonationRequest, type DonationStatus } from "../../models/donationRequest.model";
import { Funding } from "../../models/funding.model";
import { User } from "../../models/user.model";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function shortDayLabel(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

function shortDateLabel(date: Date) {
  return date.toLocaleDateString("en-US", { day: "2-digit", month: "short", timeZone: "UTC" });
}

function monthLabel(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

export async function getPublicStats() {
  const [activeDonors, openRequests, completedDonations, districts] = await Promise.all([
    User.countDocuments({ role: "donor", status: "active" }),
    DonationRequest.countDocuments({ donationStatus: "pending" }),
    DonationRequest.countDocuments({ donationStatus: "done" }),
    User.distinct("district", { status: "active" }),
  ]);

  return {
    activeDonors,
    openRequests,
    completedDonations,
    districtsCovered: districts.length,
  };
}

export async function getDashboardStats() {
  const [users, requests, totalFundingAgg, recentRequests, totalUsers, totalDonors, activeDonors] =
    await Promise.all([
      User.find({}, { role: 1, status: 1 }).lean(),
      DonationRequest.find({}, { donationStatus: 1, createdAt: 1 }).lean(),
      Funding.aggregate<{ _id: null; total: number }>([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      DonationRequest.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      User.countDocuments({}),
      User.countDocuments({ role: "donor" }),
      User.countDocuments({ role: "donor", status: "active" }),
    ]);

  const now = new Date();
  const today = startOfUtcDay(now);

  const daily = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getTime() - (6 - index) * DAY_MS);
    const nextDay = new Date(day.getTime() + DAY_MS);
    return {
      label: shortDayLabel(day),
      count: requests.filter((request) => {
        const created = new Date(request.createdAt);
        return created >= day && created < nextDay;
      }).length,
    };
  });

  const weekday = today.getUTCDay();
  const mondayOffset = (weekday + 6) % 7;
  const currentWeekStart = new Date(today.getTime() - mondayOffset * DAY_MS);

  const weekly = Array.from({ length: 6 }, (_, index) => {
    const weekStart = new Date(currentWeekStart.getTime() - (5 - index) * 7 * DAY_MS);
    const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS);
    return {
      label: shortDateLabel(weekStart),
      count: requests.filter((request) => {
        const created = new Date(request.createdAt);
        return created >= weekStart && created < weekEnd;
      }).length,
    };
  });

  const monthly = Array.from({ length: 6 }, (_, index) => {
    const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (5 - index), 1));
    const monthEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (4 - index), 1));
    return {
      label: monthLabel(monthStart),
      count: requests.filter((request) => {
        const created = new Date(request.createdAt);
        return created >= monthStart && created < monthEnd;
      }).length,
    };
  });

  const statusBreakdown: Record<DonationStatus, number> = {
    pending: 0,
    inprogress: 0,
    done: 0,
    canceled: 0,
  };
  for (const request of requests) {
    statusBreakdown[request.donationStatus as DonationStatus] += 1;
  }

  return {
    totalUsers,
    totalDonors,
    activeDonors,
    activeVolunteers: users.filter((user) => user.role === "volunteer" && user.status === "active").length,
    totalRequests: requests.length,
    totalFunding: totalFundingAgg[0]?.total ?? 0,
    statusBreakdown,
    charts: { daily, weekly, monthly },
    recentRequests,
  };
}
