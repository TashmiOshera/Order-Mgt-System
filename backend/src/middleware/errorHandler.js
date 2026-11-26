module.exports = (error, _req, res, _next) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Product images must be 5 MB or smaller." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return res.status(409).json({
      error: field === "itemCode"
        ? "That item code is already in use."
        : field === "invoiceNumber"
          ? "That invoice number is already in use."
          : "That record already exists."
    });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ error: error.message });
  }
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error);
  res.status(500).json({ error: "An unexpected server error occurred." });
};
