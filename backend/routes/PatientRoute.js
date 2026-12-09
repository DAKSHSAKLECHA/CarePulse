import express from "express";
import { registerPatient, loginPatient, getPatientProfile } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Patient registration
router.post("/register", registerPatient);

// Patient login
router.post("/login", loginPatient);

// Get patient profile (Protected)
router.get("/profile", authMiddleware, roleMiddleware("patient"), getPatientProfile);

export default router;
