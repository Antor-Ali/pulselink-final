/**
 * Local demo helper: starts an ephemeral MongoDB server on port 27017.
 * Useful for evaluators who do not have MongoDB installed. Never use this in production.
 */
import { MongoMemoryServer } from "mongodb-memory-server";

async function main() {
  const mongo = await MongoMemoryServer.create({
    instance: { port: 27017, dbName: "pulselink" },
  });
  console.log("[memory-db] Ephemeral MongoDB ready at mongodb://127.0.0.1:27017/pulselink");
  console.log("[memory-db] Keep this process running while the API is in use. Press Ctrl+C to stop.");

  const shutdown = async () => {
    await mongo.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("[memory-db] Could not start:", error);
  process.exit(1);
});
