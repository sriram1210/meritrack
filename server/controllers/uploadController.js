import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, "../uploads");

const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;

// @desc    Upload an image or proof document as base64 payload
// @route   POST /api/upload
// @access  Private
export const uploadFile = async (req, res) => {
  try {
    const { fileName, mimeType, data } = req.body;

    if (!data || typeof data !== "string") {
      return res.status(400).json({ message: "File data is required" });
    }

    // Parse either raw base64 or a data:<mime>;base64,<payload> URL
    let resolvedMime = (mimeType || "").toLowerCase();
    let base64Payload = data;

    const dataUrlMatch = data.match(/^data:([^;]+);base64,(.+)$/);
    if (dataUrlMatch) {
      resolvedMime = dataUrlMatch[1].toLowerCase();
      base64Payload = dataUrlMatch[2];
    }

    const extFromMime = ALLOWED_MIME_TO_EXT[resolvedMime];
    const extFromName = fileName ? path.extname(fileName).toLowerCase() : "";
    const allowedExts = new Set(Object.values(ALLOWED_MIME_TO_EXT));
    const ext = extFromMime || (allowedExts.has(extFromName) ? extFromName : "");

    if (!ext) {
      return res.status(400).json({
        message: "Unsupported file type. Allowed: PNG, JPG, GIF, WEBP, PDF, DOC, DOCX",
      });
    }

    const buffer = Buffer.from(base64Payload, "base64");
    if (buffer.length === 0) {
      return res.status(400).json({ message: "Uploaded file is empty" });
    }
    if (buffer.length > MAX_FILE_BYTES) {
      return res.status(400).json({ message: "File size must be 5MB or less" });
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });

    const safeBase = (fileName || "file")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    const storedName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeBase}${ext}`;
    const filePath = path.join(UPLOADS_DIR, storedName);

    fs.writeFileSync(filePath, buffer);

    return res.status(201).json({
      url: `/uploads/${storedName}`,
      fileName: storedName,
      originalName: fileName || storedName,
      size: buffer.length,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

