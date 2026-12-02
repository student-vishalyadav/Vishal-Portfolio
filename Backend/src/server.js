import app from "./app.js";
import { connectDB } from "./config/db.js";
import { validateEnvironment } from "./config/env.js";
import { frontendDist } from "./services/seo.service.js";
import { access } from "node:fs/promises";
import { resolve } from "node:path";
import mongoose from "mongoose";

const startServer = async () => {
  const config = validateEnvironment();
  if (!config.valid)
    throw new Error(
      `Invalid environment configuration:\n${config.errors.join("\n")}`,
    );
  if (config.production && process.env.SERVE_FRONTEND !== "false") {
    try {
      await access(resolve(frontendDist, "index.html"));
    } catch {
      throw new Error(
        "Built frontend is missing. Run npm run build in frontend before starting production.",
      );
    }
  }
  const database = await connectDB();
  if (!database && config.production)
    throw new Error("MongoDB must be available before production starts.");
  const server = app.listen(config.port, () => {
    console.log(
      `[Server] Portfolio backend listening on port ${config.port} (${process.env.NODE_ENV || "development"}).`,
    );
  });

  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    console.log("[Server] Shutting down.");
    const deadline = setTimeout(() => {
      server.closeAllConnections();
      process.exit(1);
    }, 10000);
    server.close(async () => {
      clearTimeout(deadline);
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
};

startServer().catch((err) => {
  console.error("[Server] Fatal error during startup:", err);
  process.exit(1);
});
