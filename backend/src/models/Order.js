const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    itemCode: { type: String, required: true },
    name: { type: String, required: true },
    imageUrl: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, sparse: true, trim: true },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    shopName: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid", required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
