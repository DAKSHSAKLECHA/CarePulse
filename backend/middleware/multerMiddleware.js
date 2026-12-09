import multer from "multer";

const storage = multer.memoryStorage(); // Store file in memory (for Cloudinary)

const fileFilter = (req, file, cb) => {
  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];

  if (!allowed.includes(file.mimetype)) {
    return cb(Object.assign(new Error("Unsupported file type"), { status: 400 }), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1,
    fields: 2,
    parts: 3,
  },
  fileFilter,
});

export default upload;
