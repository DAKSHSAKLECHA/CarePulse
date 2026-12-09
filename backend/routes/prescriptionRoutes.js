import express from "express";
import { uploadPrescription, getPrescriptions, downloadPrescription } from "../controllers/prescriptionController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import upload from "../middleware/multerMiddleware.js"; // Multer middleware for file upload

const router = express.Router();

// Route to upload a prescription (Protected & File Upload)
router.post("/upload", authMiddleware, roleMiddleware("patient"), upload.single("file"), uploadPrescription);

// Route to get all prescriptions (Protected)
router.get("/", authMiddleware, roleMiddleware("patient"), getPrescriptions);
router.get("/:id/download", authMiddleware, roleMiddleware("patient"), downloadPrescription);

export default router;
