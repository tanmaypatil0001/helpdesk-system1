const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const dir = path.join(__dirname, "../../uploads");
fs.mkdirSync(dir, { recursive: true });

const allowed = [".png", ".jpg", ".jpeg", ".pdf", ".doc", ".docx", ".txt"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(12).toString("hex") + path.extname(file.originalname).toLowerCase()),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext)
      ? cb(null, true)
      : cb(new Error("Only png, jpg, pdf, doc, docx and txt files are allowed"));
  },
});

// Wrapper so upload errors come back as a clean JSON message
module.exports = (req, res, next) =>
  upload.single("attachment")(req, res, (err) => {
    if (err)
      return res.status(400).json({
        message: err.code === "LIMIT_FILE_SIZE" ? "File must be under 5 MB" : err.message,
      });
    next();
  });
