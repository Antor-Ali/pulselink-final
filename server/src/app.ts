import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { corsOrigins, env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middlewares/error";
import announcementsRoutes from "./modules/announcements/announcements.routes";
import authRoutes from "./modules/auth/auth.routes";
import chatRoutes from "./modules/chat/chat.routes";
import contactRoutes from "./modules/contact/contact.routes";
import donationRequestRoutes from "./modules/donationRequests/donationRequests.routes";
import donorRoutes from "./modules/donors/donors.routes";
import fundingRoutes from "./modules/fundings/fundings.routes";
import statsRoutes from "./modules/stats/stats.routes";
import usersRoutes from "./modules/users/users.routes";
import { ApiError } from "./utils/ApiError";

export const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header come from curl, health checks or server-to-server calls.
      if (!origin || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new ApiError(403, `Origin ${origin} is not allowed by CORS.`));
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    name: "PulseLink API",
    version: "1.0.0",
    message: "Every drop finds its match. The PulseLink API is running.",
    health: "/api/health",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/donation-requests", donationRequestRoutes);
app.use("/api/fundings", fundingRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/announcements", announcementsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
