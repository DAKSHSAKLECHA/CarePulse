import express from "express";
import {
  predictDisease,
  chatWithAI,
  scanPrescription,
  triageSymptoms,
  assessPatientRisk,
  generateHealthTimeline,
  generateClinicalBrief,
  generateSOAPNote,
  generatePreAppointmentBrief,
  generateDiagnosisAssist,
} from "../controllers/aiController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import rateLimit from "express-rate-limit";
import { validFile } from "../utils/fileTypes.js";

const router = express.Router();
router.use(authMiddleware, rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false }));
router.use((req, res, next) => {
  if (req.get("X-AI-Demo-Consent") !== "synthetic-data-only") return res.status(400).json({ message: "AI is a portfolio demonstration. Confirm that only synthetic data will be sent to Google." });
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) return res.status(400).json({ message: "Send a JSON object." });
  if (req.path === "/scan-prescription" && (typeof req.body.base64Data !== "string" || req.body.base64Data.length > 7 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(req.body.base64Data) || !["image/jpeg", "image/png", "image/webp"].includes(req.body.mimeType) || !validFile(Buffer.from(req.body.base64Data, "base64"), req.body.mimeType))) return res.status(400).json({ message: "Send a valid image of at most 5 MB." });
  if (req.path === "/chat" && (!Array.isArray(req.body.history) || req.body.history.length < 1 || req.body.history.length > 20 || req.body.history.some(message => !message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string" || message.content.length > 4000))) return res.status(400).json({ message: "Send up to 20 short text messages." });
  if (req.path === "/predict-disease" && (!Array.isArray(req.body.symptomEntries) || req.body.symptomEntries.length < 1 || req.body.symptomEntries.length > 50)) return res.status(400).json({ message: "Send 1–50 symptom entries." });
  next();
});

// Patient routes
router.post("/predict-disease", roleMiddleware("patient"), predictDisease);
router.post("/chat", chatWithAI);
router.post("/scan-prescription", roleMiddleware("patient"), scanPrescription);
router.post("/triage", roleMiddleware("patient"), triageSymptoms);
router.post("/health-timeline", roleMiddleware("patient", "doctor"), generateHealthTimeline);
router.post("/pre-appointment-brief", roleMiddleware("patient"), generatePreAppointmentBrief);

// Doctor routes
router.post("/assess-risk", roleMiddleware("doctor"), assessPatientRisk);
router.post("/clinical-brief", roleMiddleware("doctor"), generateClinicalBrief);
router.post("/soap-note", roleMiddleware("doctor"), generateSOAPNote);
router.post("/diagnosis-assist", roleMiddleware("doctor"), generateDiagnosisAssist);

export default router;
