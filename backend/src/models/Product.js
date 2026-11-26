const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    itemCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    unitPrice: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
