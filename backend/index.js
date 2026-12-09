import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";


import symptomRoutes from "./routes/symptomRoutes.js";
import PatientRoute from "./routes/PatientRoute.js";
import DoctorRoute from "./routes/DoctorRoute.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import AppointmentRoute from "./routes/AppointmentRoute.js";
import aiRoutes from "./routes/aiRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });
export function createApp() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Set a JWT_SECRET of at least 32 random characters.");
  }
  const app = express();
  const proxyCount = Number(process.env.TRUST_PROXY_COUNT || 0);
  if (!Number.isInteger(proxyCount) || proxyCount < 0 || proxyCount > 5) throw new Error("Invalid TRUST_PROXY_COUNT");
  app.set("trust proxy", proxyCount);

  app.use(helmet());
  app.use("/api/ai/scan-prescription", authMiddleware,
    rateLimit({ windowMs: 60 * 1000, limit: 4, standardHeaders: "draft-7", legacyHeaders: false }),
    express.json({ limit: "8mb" }));
  app.use(express.json({ limit: "64kb" }));
  const origins = (process.env.CORS_ORIGINS || "http://localhost:5173").split(",").map(value => value.trim());
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || origins.includes(origin)) }));
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const validId = /^[a-f0-9]{24}$/i;
    for (const key of ["doctorId", "patientId"]) {
      if (req.body?.[key] !== undefined && (typeof req.body[key] !== "string" || !validId.test(req.body[key]))) {
        return res.status(400).json({ message: "Invalid record identifier." });
      }
    }
    next();
  });

  // Rate Limiter
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  });
  app.use("/api", limiter);
  const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: "draft-7", legacyHeaders: false });
  app.use(["/api/auth/login", "/api/auth/register", "/api/doctor/login", "/api/doctor/register"], loginLimiter);

  // Routes
  app.use("/api/symptoms", symptomRoutes);
  app.use("/api/auth", PatientRoute);
  app.use("/api/doctor", DoctorRoute);
  app.use("/api/storage", prescriptionRoutes);
  app.use("/api/appointments", AppointmentRoute);
  app.use("/api/ai", aiRoutes);

  app.get("/", (req, res) => res.json({ message: "CarePulse API is running" }));

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === "LIMIT_FILE_SIZE" || error.type === "entity.too.large") return res.status(413).json({ message: "File or request is too large." });
    if (error instanceof SyntaxError || error.name === "ValidationError" || error.name === "CastError" || error.code?.startsWith?.("LIMIT_")) return res.status(400).json({ message: "Check the supplied fields or file." });
    return res.status(error.status || 500).json({ message: error.status === 400 ? error.message : "The service is temporarily unavailable. Please retry." });
  });
  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const app = createApp();
  await connectDB();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
