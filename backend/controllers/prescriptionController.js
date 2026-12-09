import Prescription from "../models/Prescription.js";
import cloudinary from "../utils/cloudinary.js";
import { validFile } from "../utils/fileTypes.js";

// Upload Prescription
export const uploadPrescription = async (req, res) => {
  try {
    const { documentName } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (typeof documentName !== "string" || !documentName.trim() || documentName.length > 150 || !validFile(req.file.buffer, req.file.mimetype)) return res.status(400).json({ message: "Provide a short document name and a valid JPEG, PNG, WebP or PDF file (maximum 5 MB)." });

    // New documents use authenticated delivery rather than public asset URLs.
    const uploadStream = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "prescriptions", resource_type: "raw", type: "authenticated", timeout: 20000 },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    // Save to DB
    const prescription = new Prescription({
      patient: req.user.id, // Get logged-in user ID from auth middleware
      documentName,
      prescriptionUrl: uploadStream.secure_url,
      cloudinaryId: uploadStream.public_id, // Save Cloudinary ID for deletion
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype,
    });

    try {
      await prescription.save();
    } catch (error) {
      await cloudinary.uploader.destroy(uploadStream.public_id, { resource_type: "raw", type: "authenticated" }).catch(() => {});
      throw error;
    }
    res.status(201).json({ message: "Prescription uploaded successfully", prescription: publicRecord(prescription) });
  } catch {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get Patient's Prescriptions
export const getPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user.id });
    res.status(200).json(prescriptions.map(publicRecord));
  } catch {
    res.status(500).json({ message: "Server Error" });
  }
};

function publicRecord(record) {
  return { _id: record._id, documentName: record.documentName, originalFilename: record.originalFilename,
    uploadedAt: record.uploadedAt, prescriptionUrl: `/api/storage/${record._id}/download` };
}

export const downloadPrescription = async (req, res) => {
  try {
    if (!/^[a-f0-9]{24}$/i.test(req.params.id)) return res.status(400).json({ message: "Invalid document identifier." });
    const prescription = await Prescription.findOne({ _id: req.params.id, patient: req.user.id });
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    let source;
    if (prescription.cloudinaryId) {
      source = cloudinary.utils.private_download_url(prescription.cloudinaryId, "", {
        resource_type: "raw", type: "authenticated", expires_at: Math.floor(Date.now() / 1000) + 60,
      });
    } else {
      // Already-public legacy assets need a separate provider-side migration.
      const legacy = new URL(prescription.prescriptionUrl);
      if (legacy.protocol !== "https:" || legacy.hostname !== "res.cloudinary.com" ||
          !legacy.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/`) || legacy.username || legacy.password) {
        return res.status(410).json({ message: "This legacy document requires a storage migration." });
      }
      source = legacy.href;
    }
    const response = await fetch(source, { signal: AbortSignal.timeout(15000), redirect: "error" });
    if (!response.ok) return res.status(502).json({ message: "Document storage is temporarily unavailable." });
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 6 * 1024 * 1024) { await reader.cancel(); return res.status(413).json({ message: "Document exceeds the download limit." }); }
      chunks.push(Buffer.from(value));
    }
    res.set("Content-Type", ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(prescription.mimeType) ? prescription.mimeType : "application/octet-stream");
    res.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(prescription.originalFilename || "document")}`);
    res.send(Buffer.concat(chunks));
  } catch {
    res.status(503).json({ message: "Document download is temporarily unavailable." });
  }
};
