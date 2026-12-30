import { app } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/db";
import { env } from "./config/env";

async function bootstrap() {
  try {
    await connectDatabase(env.MONGODB_URI);
    console.log("[server] MongoDB connected");

    const server = app.listen(env.PORT, () => {
      console.log(`[server] PulseLink API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });

    const shutdown = (signal: string) => {
      console.log(`[server] ${signal} received, shutting down gracefully`);
      server.close(() => {
        void disconnectDatabase().finally(() => process.exit(0));
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("[server] Failed to start:", error);
    process.exit(1);
  }
}

void bootstrap();
