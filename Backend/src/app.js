import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { getDbStatus } from "./config/db.js";
import messageRoutes from "./routes/message.routes.js";
import projectRoutes from "./routes/project.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import experienceRoutes from "./routes/experience.routes.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import assistantRoutes from "./routes/assistant.routes.js";
import githubRoutes from "./routes/github.routes.js";
import cmsRoutes from "./routes/cms.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";
import { frontendDist, servePortfolioPage, serveSitemap, serveRobots } from "./services/seo.service.js";
import { sep } from "node:path";

dotenv.config();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));

// Security: Controlled CORS configuration
const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(",").map((origin) => origin.trim()),
  process.env.PUBLIC_SITE_URL,
  ...(process.env.NODE_ENV === "production" ? [] : [
    "http://localhost:5173", "http://localhost:3000",
    "http://127.0.0.1:5173", "http://127.0.0.1:3000",
  ]),
].filter(Boolean);

app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ success: false, message: "Origin is not allowed." });
  }
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (process.env.NODE_ENV === "production") {
    res.set("Strict-Transport-Security", "max-age=31536000");
    res.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data: https:; connect-src 'self' https:; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
  }
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      return callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
  })
);

// Media uploads have a separate, bounded JSON body limit.
app.use("/api/media", mediaRoutes);

// Security: Request size limits
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));

// Liveness reports that the process is running; readiness requires MongoDB.
app.get("/api/live", (req, res) => res.status(200).json({ status: "alive" }));
app.get("/api/health", (req, res) => {
  const ready = getDbStatus();
  res.set("Cache-Control", "no-store");
  res.status(ready ? 200 : 503).json({
    status: ready ? "ready" : "unavailable",
    service: "Vishal Yadav Portfolio API",
    database: ready ? "connected" : "unavailable",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Mount Modular API Routes
app.use("/api/contact", messageRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/experience", experienceRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/site", cmsRoutes);

if (process.env.SERVE_FRONTEND !== "false") {
  app.get("/sitemap.xml", serveSitemap);
  app.get("/robots.txt", serveRobots);
  app.use(express.static(frontendDist, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(`${sep}index.html`)) res.setHeader("Cache-Control", "no-store");
      else if (filePath.includes(`${sep}assets${sep}`)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      else res.setHeader("Cache-Control", "public, max-age=3600");
    },
  }));
  app.get("/", servePortfolioPage);
  app.get("/projects/:slug", servePortfolioPage);
  app.get(/^\/admin(?:\/.*)?$/, servePortfolioPage);
}

// Error Handling Middlewares
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
