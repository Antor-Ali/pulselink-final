import type { BloodGroup, DonationStatus, UserRole, UserStatus } from "@/types";

export const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const BLOOD_COMPATIBILITY: Record<
  BloodGroup,
  { canDonateTo: BloodGroup[]; canReceiveFrom: BloodGroup[] }
> = {
  "O-": {
    canDonateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["O-"],
  },
  "O+": {
    canDonateTo: ["O+", "A+", "B+", "AB+"],
    canReceiveFrom: ["O-", "O+"],
  },
  "A-": {
    canDonateTo: ["A-", "A+", "AB-", "AB+"],
    canReceiveFrom: ["O-", "A-"],
  },
  "A+": {
    canDonateTo: ["A+", "AB+"],
    canReceiveFrom: ["O-", "O+", "A-", "A+"],
  },
  "B-": {
    canDonateTo: ["B-", "B+", "AB-", "AB+"],
    canReceiveFrom: ["O-", "B-"],
  },
  "B+": {
    canDonateTo: ["B+", "AB+"],
    canReceiveFrom: ["O-", "O+", "B-", "B+"],
  },
  "AB-": {
    canDonateTo: ["AB-", "AB+"],
    canReceiveFrom: ["O-", "A-", "B-", "AB-"],
  },
  "AB+": {
    canDonateTo: ["AB+"],
    canReceiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  },
};

export const STATUS_META: Record<
  DonationStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  inprogress: {
    label: "In progress",
    className: "border-sky-200 bg-sky-50 text-sky-800",
    dot: "bg-sky-500",
  },
  done: {
    label: "Done",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
  },
  canceled: {
    label: "Canceled",
    className: "border-stone-200 bg-stone-100 text-stone-600",
    dot: "bg-stone-400",
  },
};

export const STATUS_FILTERS: Array<{ value: DonationStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export const ROLE_LABEL: Record<UserRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const ROLE_STYLE: Record<UserRole, string> = {
  donor: "border-rose-200 bg-rose-50 text-crimson",
  volunteer: "border-teal-200 bg-teal-50 text-sage",
  admin: "border-amber-200 bg-amber-50 text-amber-800",
};

export const ACCOUNT_STATUS_STYLE: Record<UserStatus, string> = {
  active: "border-emerald-200 bg-emerald-50 text-emerald-800",
  blocked: "border-red-200 bg-red-50 text-red-700",
};

export const BLOOD_GROUP_STYLE: Record<BloodGroup, string> = {
  "A+": "bg-crimson text-white",
  "A-": "bg-oxblood text-cream",
  "B+": "bg-sage text-white",
  "B-": "bg-[#1f4d41] text-cream",
  "AB+": "bg-gold text-oxblood-deep",
  "AB-": "bg-[#a97822] text-white",
  "O+": "bg-coral text-white",
  "O-": "bg-oxblood-deep text-rose",
};

export const SITE = {
  name: "PulseLink",
  tagline: "Every drop finds its match.",
  phone: "+880 1712-345678",
  phoneHref: "tel:+8801712345678",
  email: "hello@pulselink.org",
  address: "House 42, Road 7, Dhanmondi, Dhaka 1205",
  hours: "Saturday – Thursday · 9:00 AM – 6:00 PM",
};

export const FAQ_SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare?",
  "What happens during donation?",
  "How do I care for myself afterwards?",
];

export const ELIGIBILITY_GUIDE = [
  {
    title: "Age & weight",
    detail: "Generally 18–60 years old and at least 50 kg — the blood bank confirms your eligibility.",
  },
  {
    title: "Healthy on the day",
    detail: "No fever or infection, and your haemoglobin, blood pressure and pulse are checked.",
  },
  {
    title: "A little space between gifts",
    detail: "Whole-blood donors usually wait at least 3 months before donating again.",
  },
  {
    title: "Bring your ID",
    detail: "A photo ID and a list of any medicines help the screening team keep you safe.",
  },
];
