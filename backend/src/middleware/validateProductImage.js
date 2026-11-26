const fs = require("fs");

const signatures = {
  "image/jpeg": (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  "image/png": (buffer) => buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (buffer) =>
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
};

module.exports = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const handle = await fs.promises.open(req.file.path, "r");
    const header = Buffer.alloc(12);
    try {
      await handle.read(header, 0, header.length, 0);
    } finally {
      await handle.close();
    }

    if (!signatures[req.file.mimetype]?.(header)) {
      await fs.promises.unlink(req.file.path);
      req.file = undefined;
      return res.status(400).json({ error: "The uploaded file content does not match a supported image format." });
    }
    return next();
  } catch (error) {
    try {
      await fs.promises.unlink(req.file.path);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error("Failed to remove an unverified product image:", cleanupError);
      }
    }
    if (error.code === "ENOENT") {
      return next(Object.assign(new Error("Uploaded image could not be verified."), { status: 400 }));
    }
    return next(error);
  }
};
