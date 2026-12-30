import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "pulselink-test-secret-that-is-long-enough-123456";
process.env.PAYMENT_MODE = "demo";
process.env.CLIENT_URL = "http://localhost:3000";
process.env.SERVER_URL = "http://localhost:5000";
process.env.GEMINI_API_KEY = "";
process.env.OPENAI_API_KEY = "";

let mongo: MongoMemoryServer;
let app: import("express").Express;
let disconnectDatabase: () => Promise<void>;
let DonationRequest: typeof import("../models/donationRequest.model").DonationRequest;
let User: typeof import("../models/user.model").User;

const state = {
  adminToken: "",
  donorOneToken: "",
  donorTwoToken: "",
  donorThreeToken: "",
  donorOneId: "",
  donorTwoId: "",
  donorThreeId: "",
  adminId: "",
  requestId: "",
  secondRequestId: "",
};

function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

const validRegistration = {
  name: "Test Donor One",
  email: "donor.one@example.com",
  password: "Secret@123",
  bloodGroup: "O-",
  district: "Dhaka",
  upazila: "Savar",
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri("pulselink_test");

  const db = await import("../config/db");
  const appModule = await import("../app");
  const userModule = await import("../models/user.model");
  const requestModule = await import("../models/donationRequest.model");

  app = appModule.app;
  disconnectDatabase = db.disconnectDatabase;
  User = userModule.User;
  DonationRequest = requestModule.DonationRequest;

  await db.connectDatabase(process.env.MONGODB_URI);

  const admin = await User.create({
    name: "Test Admin",
    email: "admin.test@example.com",
    password: await bcrypt.hash("Admin@12345", 10),
    avatar: "https://example.com/admin.png",
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Savar",
    role: "admin",
    status: "active",
  });
  state.adminId = String(admin._id);

  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin.test@example.com", password: "Admin@12345" });
  assert.equal(adminLogin.status, 200);
  state.adminToken = adminLogin.body.data.token;
});

after(async () => {
  await disconnectDatabase();
  await mongo.stop();
});

test("health check, API index and JSON 404 handler respond correctly", async () => {
  const health = await request(app).get("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.status, "ok");

  const root = await request(app).get("/");
  assert.equal(root.status, 200);
  assert.equal(root.body.name, "PulseLink API");

  const missing = await request(app).get("/api/does-not-exist");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.success, false);

  const allowedCors = await request(app).get("/api/health").set("Origin", "http://localhost:3000");
  assert.equal(allowedCors.headers["access-control-allow-origin"], "http://localhost:3000");

  const blockedCors = await request(app).get("/api/health").set("Origin", "http://evil.example");
  assert.equal(blockedCors.status, 403);
});

test("registration validates input, assigns donor/active defaults and hashes passwords", async () => {
  const invalid = await request(app).post("/api/auth/register").send({
    ...validRegistration,
    email: "not-an-email",
    bloodGroup: "Z+",
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.success, false);

  const created = await request(app).post("/api/auth/register").send(validRegistration);
  assert.equal(created.status, 201);
  assert.equal(created.body.data.user.role, "donor");
  assert.equal(created.body.data.user.status, "active");
  assert.equal(created.body.data.user.email, "donor.one@example.com");
  assert.equal(created.body.data.user.password, undefined);
  assert.ok(created.body.data.token);
  assert.match(created.body.data.user.avatar, /^https:\/\//);
  state.donorOneToken = created.body.data.token;
  state.donorOneId = created.body.data.user._id;

  const stored = await User.findById(state.donorOneId).select("+password");
  assert.ok(stored);
  assert.notEqual(stored!.password, validRegistration.password);
  assert.ok(stored!.password.startsWith("$2"));

  const duplicate = await request(app).post("/api/auth/register").send(validRegistration);
  assert.equal(duplicate.status, 409);

  for (const [index, bloodGroup, district, upazila] of [
    ["two", "A+", "Dhaka", "Dhamrai"],
    ["three", "B+", "Chattogram", "Panchlaish"],
  ]) {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: `Test Donor ${index}`,
        email: `donor.${index}@example.com`,
        password: "Secret@123",
        bloodGroup,
        district,
        upazila,
      });
    assert.equal(response.status, 201);
    if (index === "two") {
      state.donorTwoToken = response.body.data.token;
      state.donorTwoId = response.body.data.user._id;
    } else {
      state.donorThreeToken = response.body.data.token;
      state.donorThreeId = response.body.data.user._id;
    }
  }
});

test("login, /auth/me and profile updates work; email cannot be changed", async () => {
  const wrong = await request(app)
    .post("/api/auth/login")
    .send({ email: "donor.one@example.com", password: "wrong-password" });
  assert.equal(wrong.status, 401);

  const good = await request(app)
    .post("/api/auth/login")
    .send({ email: "donor.one@example.com", password: "Secret@123" });
  assert.equal(good.status, 200);

  const me = await request(app).get("/api/auth/me").set(auth(state.donorOneToken));
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.name, "Test Donor One");

  const updated = await request(app)
    .patch("/api/auth/me")
    .set(auth(state.donorOneToken))
    .send({ name: "Test Donor Updated", email: "hacked@example.com", upazila: "Dhamrai" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.user.name, "Test Donor Updated");
  assert.equal(updated.body.data.user.email, "donor.one@example.com");
  assert.equal(updated.body.data.user.upazila, "Dhamrai");

  const noAuth = await request(app).get("/api/auth/me");
  assert.equal(noAuth.status, 401);

  const badToken = await request(app).get("/api/auth/me").set(auth("clearly-not-a-jwt"));
  assert.equal(badToken.status, 401);
});

test("donors can create requests and pending requests appear publicly", async () => {
  const donorCreate = await request(app)
    .post("/api/donation-requests")
    .set(auth(state.donorOneToken))
    .send({
      requesterName: "Spoofed Name",
      recipientName: "Rokeya Begum",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Savar",
      hospitalName: "Enam Medical College & Hospital",
      fullAddress: "9/3 Parboti Nagar, Savar, Dhaka",
      bloodGroup: "O-",
      donationDate: "2027-01-15",
      donationTime: "10:30",
      requestMessage: "My aunt needs O-negative blood for an urgent surgery this week.",
      donationStatus: "done",
    });

  assert.equal(donorCreate.status, 201);
  assert.equal(donorCreate.body.data.request.requesterName, "Test Donor Updated");
  assert.equal(donorCreate.body.data.request.requesterEmail, "donor.one@example.com");
  assert.equal(donorCreate.body.data.request.donationStatus, "pending");
  state.requestId = donorCreate.body.data.request._id;

  const invalid = await request(app)
    .post("/api/donation-requests")
    .set(auth(state.donorOneToken))
    .send({ recipientName: "X", bloodGroup: "O-", donationDate: "not-a-date" });
  assert.equal(invalid.status, 400);

  const donation = await request(app)
    .post("/api/donation-requests")
    .set(auth(state.donorTwoToken))
    .send({
      recipientName: "Shafiqul Islam",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Dhamrai",
      hospitalName: "Dhamrai Upazila Health Complex",
      fullAddress: "Kalampur Bus Stand, Dhamrai, Dhaka",
      bloodGroup: "A+",
      donationDate: "2027-01-18",
      donationTime: "09:00",
      requestMessage: "My father needs one unit of A-positive blood for his treatment.",
    });
  assert.equal(donation.status, 201);
  state.secondRequestId = donation.body.data.request._id;

  const publicList = await request(app).get("/api/donation-requests/public");
  assert.equal(publicList.status, 200);
  assert.equal(publicList.body.data.requests.length, 2);
  assert.equal(publicList.body.data.requests[0].requesterEmail, undefined);
  assert.ok(publicList.body.data.requests.every((item: { donationStatus: string }) => item.donationStatus === "pending"));

  const myList = await request(app)
    .get("/api/donation-requests/my?limit=1&page=1")
    .set(auth(state.donorOneToken));
  assert.equal(myList.status, 200);
  assert.equal(myList.body.data.requests.length, 1);
  assert.equal(myList.body.data.meta.total, 1);

  const allAsDonor = await request(app)
    .get("/api/donation-requests")
    .set(auth(state.donorOneToken));
  assert.equal(allAsDonor.status, 403);

  const unauthenticatedDetails = await request(app).get(`/api/donation-requests/${state.requestId}`);
  assert.equal(unauthenticatedDetails.status, 401);
});

test("volunteers are promoted by an admin and receive only list + status permissions", async () => {
  const blockSelf = await request(app)
    .patch(`/api/users/${state.adminId}/status`)
    .set(auth(state.adminToken))
    .send({ status: "blocked" });
  assert.equal(blockSelf.status, 400);

  const promoteSelf = await request(app)
    .patch(`/api/users/${state.adminId}/role`)
    .set(auth(state.adminToken))
    .send({ role: "donor" });
  assert.equal(promoteSelf.status, 400);

  const promote = await request(app)
    .patch(`/api/users/${state.donorThreeId}/role`)
    .set(auth(state.adminToken))
    .send({ role: "volunteer" });
  assert.equal(promote.status, 200);
  assert.equal(promote.body.data.user.role, "volunteer");

  const allAsVolunteer = await request(app)
    .get("/api/donation-requests?status=pending&limit=10")
    .set(auth(state.donorThreeToken));
  assert.equal(allAsVolunteer.status, 200);
  assert.equal(allAsVolunteer.body.data.meta.total, 2);

  const volunteerCreate = await request(app)
    .post("/api/donation-requests")
    .set(auth(state.donorThreeToken))
    .send({
      recipientName: "Not Allowed",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Savar",
      hospitalName: "Some Hospital",
      fullAddress: "Some address line, Dhaka",
      bloodGroup: "O+",
      donationDate: "2027-02-01",
      donationTime: "10:00",
      requestMessage: "Volunteers should not be able to create a donation request.",
    });
  assert.equal(volunteerCreate.status, 403);

  const editAttempt = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorThreeToken))
    .send({ requestMessage: "Volunteers must not edit this field at all." });
  assert.equal(editAttempt.status, 403);

  const deleteAttempt = await request(app)
    .delete(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorThreeToken));
  assert.equal(deleteAttempt.status, 403);

  const statusUpdate = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorThreeToken))
    .send({ donationStatus: "canceled" });
  assert.equal(statusUpdate.status, 200);
  assert.equal(statusUpdate.body.data.request.donationStatus, "canceled");

  const restore = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorThreeToken))
    .send({ donationStatus: "pending" });
  assert.equal(restore.status, 200);
  assert.equal(restore.body.data.request.donationStatus, "pending");
});

test("donation workflow enforces ownership and status transitions", async () => {
  const ownerSelfDonate = await request(app)
    .patch(`/api/donation-requests/${state.requestId}/donate`)
    .set(auth(state.donorOneToken));
  assert.equal(ownerSelfDonate.status, 400);

  const donate = await request(app)
    .patch(`/api/donation-requests/${state.requestId}/donate`)
    .set(auth(state.donorTwoToken));
  assert.equal(donate.status, 200);
  assert.equal(donate.body.data.request.donationStatus, "inprogress");
  assert.equal(donate.body.data.request.donorName, "Test Donor two");
  assert.equal(donate.body.data.request.donorEmail, "donor.two@example.com");

  const donateAgain = await request(app)
    .patch(`/api/donation-requests/${state.requestId}/donate`)
    .set(auth(state.donorThreeToken));
  assert.equal(donateAgain.status, 409);

  const otherDonorEdit = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorTwoToken))
    .send({ requestMessage: "Trying to edit a request that is not mine." });
  assert.equal(otherDonorEdit.status, 403);

  const editOwn = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorOneToken))
    .send({ hospitalName: "Enam Medical College, Savar", donationTime: "11:15" });
  assert.equal(editOwn.status, 200);
  assert.equal(editOwn.body.data.request.hospitalName, "Enam Medical College, Savar");

  const skipStatus = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorOneToken))
    .send({ donationStatus: "pending" });
  assert.equal(skipStatus.status, 400);

  const done = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorOneToken))
    .send({ donationStatus: "done" });
  assert.equal(done.status, 200);
  assert.equal(done.body.data.request.donationStatus, "done");

  const cancelAfterDone = await request(app)
    .patch(`/api/donation-requests/${state.requestId}`)
    .set(auth(state.donorOneToken))
    .send({ donationStatus: "canceled" });
  assert.equal(cancelAfterDone.status, 400);

  const publicAfterDone = await request(app).get("/api/donation-requests/public");
  assert.ok(publicAfterDone.body.data.requests.every((item: { _id: string }) => item._id !== state.requestId));

  const deleteByOther = await request(app)
    .delete(`/api/donation-requests/${state.secondRequestId}`)
    .set(auth(state.donorOneToken));
  assert.equal(deleteByOther.status, 403);
});

test("admin can manage every request and every user; blocked users cannot create requests", async () => {
  const adminEdit = await request(app)
    .patch(`/api/donation-requests/${state.secondRequestId}`)
    .set(auth(state.adminToken))
    .send({ hospitalName: "Dhamrai Health Complex (updated by admin)" });
  assert.equal(adminEdit.status, 200);

  const block = await request(app)
    .patch(`/api/users/${state.donorThreeId}/status`)
    .set(auth(state.adminToken))
    .send({ status: "blocked" });
  assert.equal(block.status, 200);
  assert.equal(block.body.data.user.status, "blocked");

  const blockedCreate = await request(app)
    .post("/api/donation-requests")
    .set(auth(state.donorThreeToken))
    .send({
      recipientName: "Blocked User Request",
      recipientDistrict: "Dhaka",
      recipientUpazila: "Dhamrai",
      hospitalName: "Some Hospital",
      fullAddress: "Some address, Dhamrai, Dhaka",
      bloodGroup: "O+",
      donationDate: "2027-02-02",
      donationTime: "10:00",
      requestMessage: "A blocked account should not be allowed to create requests.",
    });
  assert.equal(blockedCreate.status, 403);

  const blockedDonate = await request(app)
    .patch(`/api/donation-requests/${state.secondRequestId}/donate`)
    .set(auth(state.donorThreeToken));
  assert.equal(blockedDonate.status, 403);

  const users = await request(app)
    .get("/api/users?status=blocked")
    .set(auth(state.adminToken));
  assert.equal(users.status, 200);
  assert.equal(users.body.data.meta.total, 1);
  assert.equal(users.body.data.users[0].password, undefined);

  const donorListUsers = await request(app).get("/api/users").set(auth(state.donorOneToken));
  assert.equal(donorListUsers.status, 403);

  const unblock = await request(app)
    .patch(`/api/users/${state.donorThreeId}/status`)
    .set(auth(state.adminToken))
    .send({ status: "active" });
  assert.equal(unblock.status, 200);
  assert.equal(unblock.body.data.user.status, "active");

  const adminDelete = await request(app)
    .delete(`/api/donation-requests/${state.secondRequestId}`)
    .set(auth(state.adminToken));
  assert.equal(adminDelete.status, 200);

  const missing = await request(app)
    .get(`/api/donation-requests/${state.secondRequestId}`)
    .set(auth(state.adminToken));
  assert.equal(missing.status, 404);
});

test("donor search returns only active users matching every supplied filter", async () => {
  const all = await request(app).get("/api/donors/search");
  assert.equal(all.status, 200);
  assert.ok(all.body.data.donors.length >= 2);
  assert.equal(all.body.data.donors[0].password, undefined);
  assert.equal(all.body.data.donors[0].email, undefined);

  const filtered = await request(app)
    .get("/api/donors/search?bloodGroup=O-&district=Dhaka&upazila=Dhamrai");
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.data.total, 1);
  assert.equal(filtered.body.data.donors[0].name, "Test Donor Updated");

  await request(app)
    .patch(`/api/users/${state.donorOneId}/status`)
    .set(auth(state.adminToken))
    .send({ status: "blocked" });
  const blockedSearch = await request(app)
    .get("/api/donors/search?bloodGroup=O-&district=Dhaka&upazila=Dhamrai");
  assert.equal(blockedSearch.body.data.total, 0);
  await request(app)
    .patch(`/api/users/${state.donorOneId}/status`)
    .set(auth(state.adminToken))
    .send({ status: "active" });
});

test("demo funding records contributions and aggregates totals", async () => {
  const tooSmall = await request(app)
    .post("/api/fundings/initiate")
    .set(auth(state.donorOneToken))
    .send({ amount: 5 });
  assert.equal(tooSmall.status, 400);

  const contribute = await request(app)
    .post("/api/fundings/initiate")
    .set(auth(state.donorOneToken))
    .send({ amount: 750 });
  assert.equal(contribute.status, 201);
  assert.equal(contribute.body.data.demo, true);
  assert.match(contribute.body.data.redirectUrl, /\/dashboard\/funding\?payment=success/);

  const second = await request(app)
    .post("/api/fundings/initiate")
    .set(auth(state.donorTwoToken))
    .send({ amount: 250 });
  assert.equal(second.status, 201);

  const list = await request(app).get("/api/fundings?page=1&limit=5").set(auth(state.donorOneToken));
  assert.equal(list.status, 200);
  assert.equal(list.body.data.fundings.length, 2);
  assert.equal(list.body.data.meta.totalAmount, 1000);
  assert.equal(list.body.data.meta.averageAmount, 500);

  const noAuth = await request(app).get("/api/fundings");
  assert.equal(noAuth.status, 401);
});

test("stats endpoints return public counters and role-protected dashboard analytics", async () => {
  const publicStats = await request(app).get("/api/stats/public");
  assert.equal(publicStats.status, 200);
  assert.equal(publicStats.body.data.stats.activeDonors, 2);
  assert.equal(publicStats.body.data.stats.openRequests, 0);

  const forbidden = await request(app).get("/api/stats/dashboard").set(auth(state.donorOneToken));
  assert.equal(forbidden.status, 403);

  for (const token of [state.adminToken, state.donorThreeToken]) {
    const stats = await request(app).get("/api/stats/dashboard").set(auth(token));
    assert.equal(stats.status, 200);
    const data = stats.body.data.stats;
    assert.equal(data.totalUsers, 4);
    assert.equal(data.totalRequests, 1);
    assert.equal(data.totalFunding, 1000);
    assert.equal(data.statusBreakdown.done, 1);
    assert.equal(data.charts.daily.length, 7);
    assert.equal(data.charts.weekly.length, 6);
    assert.equal(data.charts.monthly.length, 6);
    const weeklyTotal = data.charts.weekly.reduce((sum: number, item: { count: number }) => sum + item.count, 0);
    assert.ok(weeklyTotal >= 1);
  }
});

test("AI guide returns helpful answers with a medical disclaimer (knowledge-base fallback)", async () => {
  const eligibility = await request(app)
    .post("/api/chat")
    .send({ message: "Who is eligible to donate blood? What are the age and weight rules?" });
  assert.equal(eligibility.status, 200);
  assert.equal(eligibility.body.data.provider, "knowledge-base");
  assert.match(eligibility.body.data.reply, /18–60|50 kg/i);
  assert.match(eligibility.body.data.disclaimer, /not a medical diagnosis/i);

  const emergency = await request(app)
    .post("/api/chat")
    .send({ message: "This is an emergency, someone is bleeding heavily after an accident" });
  assert.equal(emergency.status, 200);
  assert.match(emergency.body.data.reply, /999|emergency/i);

  const invalid = await request(app).post("/api/chat").send({ message: "a" });
  assert.equal(invalid.status, 400);
});

test("contact messages and announcement content management work", async () => {
  const contact = await request(app).post("/api/contact").send({
    name: "Ayesha Siddika",
    email: "ayesha@example.com",
    subject: "Volunteering with PulseLink",
    message: "I would like to help coordinate donation camps in my university.",
  });
  assert.equal(contact.status, 201);

  const forbidden = await request(app)
    .post("/api/announcements")
    .set(auth(state.donorOneToken))
    .send({ title: "Not allowed", message: "Donors cannot publish announcements." });
  assert.equal(forbidden.status, 403);

  const created = await request(app)
    .post("/api/announcements")
    .set(auth(state.adminToken))
    .send({ title: "Camp this Friday", message: "Join our donation camp at Savar from 9am to 4pm." });
  assert.equal(created.status, 201);
  const announcementId = created.body.data.announcement._id;

  const publicList = await request(app).get("/api/announcements/public");
  assert.equal(publicList.status, 200);
  assert.equal(publicList.body.data.announcements.length, 1);

  const update = await request(app)
    .patch(`/api/announcements/${announcementId}`)
    .set(auth(state.adminToken))
    .send({ published: false });
  assert.equal(update.status, 200);

  const afterUnpublish = await request(app).get("/api/announcements/public");
  assert.equal(afterUnpublish.body.data.announcements.length, 0);

  const remove = await request(app)
    .delete(`/api/announcements/${announcementId}`)
    .set(auth(state.adminToken));
  assert.equal(remove.status, 200);
});
