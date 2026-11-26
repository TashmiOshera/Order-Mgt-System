const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Shop = require("../models/Shop");

exports.listOrders = async (_req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json(orders.map((order) => ({ ...order, paymentStatus: order.paymentStatus || "unpaid" })));
};

exports.getSalesSummary = async (_req, res) => {
  const sales = await Order.aggregate([
    { $unwind: "$items" },
    { $match: { "items.product": { $ne: null } } },
    {
      $group: {
        _id: "$items.product",
        quantitySold: { $sum: "$items.quantity" }
      }
    }
  ]);
  res.json(sales);
};

exports.updatePaymentStatus = async (req, res) => {
  const paymentStatus = String(req.body.paymentStatus || "").trim().toLowerCase();
  if (!["paid", "unpaid"].includes(paymentStatus)) {
    return res.status(400).json({ error: "Payment status must be paid or unpaid." });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { $set: { paymentStatus } },
    { new: true, runValidators: true }
  );
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  res.json(order);
};

exports.updateInvoiceNumber = async (req, res) => {
  const invoiceNumber = String(req.body.invoiceNumber || "").trim();
  if (!invoiceNumber) {
    return res.status(400).json({ error: "Enter an invoice number." });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { $set: { invoiceNumber } },
    { new: true, runValidators: true }
  );
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  res.json(order);
};

exports.createOrder = async (req, res) => {
  const decrementedItems = [];

  try {
    const shopId = req.body.shopId;
    const invoiceNumber = String(req.body.invoiceNumber || "").trim();
    if (!invoiceNumber) {
      return res.status(400).json({ error: "Enter an invoice number." });
    }
    if (await Order.exists({ invoiceNumber })) {
      return res.status(409).json({ error: "That invoice number is already in use. Enter a different invoice number." });
    }
    if (!mongoose.isValidObjectId(shopId)) {
      return res.status(400).json({ error: "Select a valid shop." });
    }
    if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({ error: "Add at least one item to the order." });
    }

    const quantities = new Map();
    const selectedProductIds = new Set();
    for (const item of req.body.items) {
      if (!mongoose.isValidObjectId(item.productId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({
          error: "Each order item must have a valid product and a whole-number quantity greater than zero."
        });
      }
      if (selectedProductIds.has(String(item.productId))) {
        return res.status(400).json({ error: "Select each item only once and update its quantity in that item row." });
      }
      selectedProductIds.add(String(item.productId));
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
    }

    const shop = await Shop.findById(shopId).lean();
    if (!shop) {
      return res.status(404).json({ error: "Shop not found." });
    }

    const orderItems = [];
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
        { new: true }
      );
      if (!product) {
        const existingProduct = await Product.findById(productId).lean();
        if (!existingProduct) {
          throw Object.assign(new Error("One of the selected items no longer exists."), { status: 404 });
        }
        throw Object.assign(
          new Error(`Not enough stock for ${existingProduct.name}. Available: ${existingProduct.quantity}.`),
          { status: 409 }
        );
      }

      decrementedItems.push({ productId, quantity });
      orderItems.push({
        product: product._id,
        itemCode: product.itemCode,
        name: product.name,
        imageUrl: product.imageUrl || "",
        quantity,
        unitPrice: product.unitPrice,
        lineTotal: product.unitPrice * quantity
      });
    }

    const total = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const order = await Order.create({
      invoiceNumber,
      shop: shop._id,
      shopName: shop.name,
      items: orderItems,
      total
    });
    res.status(201).json(order);
  } catch (error) {
    for (const item of decrementedItems) {
      try {
        await Product.updateOne({ _id: item.productId }, { $inc: { quantity: item.quantity } });
      } catch (rollbackError) {
        console.error("Failed to restore stock after order creation failed:", rollbackError);
        return res.status(500).json({
          error: "Order failed and stock restoration needs attention. Check server logs."
        });
      }
    }
    throw error;
  }
};
