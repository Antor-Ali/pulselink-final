export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DonationRequest {
  _id: string;
  requester: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donor?: string | null;
  donorName?: string;
  donorEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicDonationRequest {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  donationStatus: "pending";
  createdAt: string;
}

export interface DonorResult {
  _id: string;
  name: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: UserRole;
}

export interface Funding {
  _id: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  transactionId: string;
  createdAt: string;
}

export interface Announcement {
  _id: string;
  title: string;
  message: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface FundingMeta extends PaginationMeta {
  totalAmount: number;
  averageAmount: number;
}

export interface PublicStats {
  activeDonors: number;
  openRequests: number;
  completedDonations: number;
  districtsCovered: number;
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  activeDonors: number;
  activeVolunteers: number;
  totalRequests: number;
  totalFunding: number;
  statusBreakdown: Record<DonationStatus, number>;
  charts: {
    daily: ChartPoint[];
    weekly: ChartPoint[];
    monthly: ChartPoint[];
  };
  recentRequests: DonationRequest[];
}

export interface AuthPayload {
  user: User;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
}
