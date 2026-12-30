import bcrypt from "bcryptjs";
import type { Types } from "mongoose";
import { connectDatabase, disconnectDatabase } from "../config/db";
import { env } from "../config/env";
import { Announcement } from "../models/announcement.model";
import { DonationRequest } from "../models/donationRequest.model";
import { Funding } from "../models/funding.model";
import { User, type IUser } from "../models/user.model";
import { buildFallbackAvatar } from "../modules/auth/auth.service";
import type { BLOOD_GROUPS } from "../utils/serializers";

type BloodGroup = (typeof BLOOD_GROUPS)[number];

async function upsertUser(input: {
  name: string;
  email: string;
  password: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: IUser["role"];
  status?: IUser["status"];
}) {
  const hashedPassword = await bcrypt.hash(input.password, 12);
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    existing.name = input.name;
    existing.password = hashedPassword;
    existing.avatar = buildFallbackAvatar(input.name);
    existing.bloodGroup = input.bloodGroup;
    existing.district = input.district;
    existing.upazila = input.upazila;
    existing.role = input.role;
    existing.status = input.status ?? "active";
    await existing.save();
    return existing;
  }
  return User.create({
    ...input,
    status: input.status ?? "active",
    avatar: buildFallbackAvatar(input.name),
    password: hashedPassword,
  });
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

async function seedDemoData(admin: { _id: Types.ObjectId; name: string; email: string }) {
  const existingDemo = await User.findOne({ email: "arif@pulselink.demo" });
  if (existingDemo) {
    console.log("[seed] Demo donor data already exists, skipping.");
    return;
  }

  const demoPassword = "Donor@12345";
  const donors = await Promise.all([
    upsertUser({ name: "Arif Hossain", email: "arif@pulselink.demo", password: demoPassword, bloodGroup: "O-", district: "Dhaka", upazila: "Savar", role: "donor" }),
    upsertUser({ name: "Nusrat Jahan", email: "nusrat@pulselink.demo", password: demoPassword, bloodGroup: "A+", district: "Dhaka", upazila: "Dhamrai", role: "donor" }),
    upsertUser({ name: "Tanvir Ahmed", email: "tanvir@pulselink.demo", password: demoPassword, bloodGroup: "B+", district: "Chattogram", upazila: "Hathazari", role: "donor" }),
    upsertUser({ name: "Mehedi Hasan", email: "mehedi@pulselink.demo", password: demoPassword, bloodGroup: "AB+", district: "Sylhet", upazila: "Sylhet Sadar", role: "donor" }),
    upsertUser({ name: "Sadia Rahman", email: "sadia@pulselink.demo", password: demoPassword, bloodGroup: "O+", district: "Khulna", upazila: "Dumuria", role: "donor" }),
    upsertUser({ name: "Rafiul Islam", email: "rafiul@pulselink.demo", password: demoPassword, bloodGroup: "A-", district: "Rajshahi", upazila: "Paba", role: "donor" }),
    upsertUser({ name: "Farzana Akter", email: "farzana@pulselink.demo", password: demoPassword, bloodGroup: "B-", district: "Dhaka", upazila: "Keraniganj", role: "donor", status: "blocked" }),
    upsertUser({ name: "Imran Kabir", email: "imran@pulselink.demo", password: demoPassword, bloodGroup: "AB-", district: "Barishal", upazila: "Barishal Sadar (Kotwali)", role: "donor" }),
    upsertUser({ name: "Sumaiya Islam", email: "volunteer@pulselink.demo", password: demoPassword, bloodGroup: "O+", district: "Dhaka", upazila: "Savar", role: "volunteer" }),
  ]);

  const [arif, nusrat, tanvir, , sadia, , , imran, sumaiya] = donors;

  const requests = await DonationRequest.insertMany([
    {
      requester: arif._id,
      requesterName: arif.name,
      requesterEmail: arif.email,
      recipientName: "Rokeya Begum",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Savar",
      hospitalName: "Enam Medical College & Hospital",
      fullAddress: "9/3 Parboti Nagar, Thana Road, Savar, Dhaka",
      bloodGroup: "O-",
      donationDate: daysFromNow(2),
      donationTime: "10:30",
      requestMessage:
        "My aunt is scheduled for an emergency surgery and the hospital blood bank has asked us to arrange two units of O-negative blood. She is stable now, but the procedure cannot go ahead without donors. Thank you for reading.",
      donationStatus: "pending",
    },
    {
      requester: nusrat._id,
      requesterName: nusrat.name,
      requesterEmail: nusrat.email,
      recipientName: "Shafiqul Islam",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Dhamrai",
      hospitalName: "Dhamrai Upazila Health Complex",
      fullAddress: "Kalampur Bus Stand, Dhamrai, Dhaka",
      bloodGroup: "A+",
      donationDate: daysFromNow(4),
      donationTime: "09:00",
      requestMessage:
        "My father is receiving treatment for a chronic blood condition and needs one unit of A-positive blood this week. The hospital team will guide the donor through the process.",
      donationStatus: "pending",
    },
    {
      requester: tanvir._id,
      requesterName: tanvir.name,
      requesterEmail: tanvir.email,
      recipientName: "Jannatul Ferdous",
      recipientDistrict: "Chattogram",
      recipientUpazila: "Hathazari",
      hospitalName: "Chattogram Medical College Hospital",
      fullAddress: "KB Abdus Sattar Road, Panchlaish, Chattogram",
      bloodGroup: "B+",
      donationDate: daysFromNow(1),
      donationTime: "15:00",
      requestMessage:
        "A close family friend is undergoing a planned caesarean section and needs one unit of B-positive blood kept ready. We would be deeply grateful for any nearby donor.",
      donationStatus: "pending",
    },
    {
      requester: sadia._id,
      requesterName: sadia.name,
      requesterEmail: sadia.email,
      recipientName: "Abdul Malek",
      recipientDistrict: "Khulna",
      recipientUpazila: "Dumuria",
      hospitalName: "Khulna Medical College Hospital",
      fullAddress: "Sonadanga Main Road, Khalishpur, Khulna",
      bloodGroup: "O+",
      donationDate: daysFromNow(3),
      donationTime: "11:00",
      requestMessage:
        "My neighbour is recovering after a road accident and needs O-positive blood. He is being monitored at KMCH and the transfusion is planned for this week.",
      donationStatus: "inprogress",
      donor: imran._id,
      donorName: imran.name,
      donorEmail: imran.email,
    },
    {
      requester: imran._id,
      requesterName: imran.name,
      requesterEmail: imran.email,
      recipientName: "Hasina Akter",
      recipientDistrict: "Barishal",
      recipientUpazila: "Barishal Sadar (Kotwali)",
      hospitalName: "Sher-e-Bangla Medical College Hospital",
      fullAddress: "Band Road, Barishal Sadar, Barishal",
      bloodGroup: "AB-",
      donationDate: daysFromNow(-11),
      donationTime: "12:30",
      requestMessage:
        "My mother needed a unit of AB-negative blood during her treatment at SBMCH. We found a wonderful donor through PulseLink and she has completed the donation.",
      donationStatus: "done",
      donor: tanvir._id,
      donorName: tanvir.name,
      donorEmail: tanvir.email,
    },
  ]);

  await Funding.insertMany([
    { user: admin._id, userName: admin.name, userEmail: admin.email, amount: 2500, status: "paid", paymentMethod: "demo", transactionId: "DEMO-SEED-001" },
    { user: arif._id, userName: arif.name, userEmail: arif.email, amount: 500, status: "paid", paymentMethod: "demo", transactionId: "DEMO-SEED-002" },
    { user: sadia._id, userName: sadia.name, userEmail: sadia.email, amount: 1000, status: "paid", paymentMethod: "demo", transactionId: "DEMO-SEED-003" },
    { user: sumaiya._id, userName: sumaiya.name, userEmail: sumaiya.email, amount: 300, status: "paid", paymentMethod: "demo", transactionId: "DEMO-SEED-004" },
  ]);

  await Announcement.create({
    title: "Winter donation drive is open",
    message:
      "Our partner hospitals are seeing a seasonal dip in O-negative and B-negative stock. If you are eligible, please check the open requests and book a convenient time.",
    published: true,
    createdBy: admin._id,
  });

  console.log(`[seed] Created demo accounts (${requests.length} requests, 4 contributions). Demo password: ${demoPassword}`);
}

async function main() {
  await connectDatabase(env.MONGODB_URI);

  const admin = await upsertUser({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL.toLowerCase(),
    password: env.ADMIN_PASSWORD,
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Savar",
    role: "admin",
  });

  console.log("[seed] Admin account ready:");
  console.log(`       email:    ${admin.email}`);
  console.log(`       password: ${env.ADMIN_PASSWORD}`);
  console.log("       Change the password in production and keep it private.");

  if (env.SEED_DEMO_DATA) {
    await seedDemoData({ _id: admin._id, name: admin.name, email: admin.email });
  }

  await disconnectDatabase();
}

main().catch((error) => {
  console.error("[seed] Failed:", error);
  process.exit(1);
});
