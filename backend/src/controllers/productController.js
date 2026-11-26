const fs = require("fs");
const Product = require("../models/Product");

function productFields(body, imageUrl) {
  return {
    itemCode: String(body.itemCode || "").trim().toUpperCase(),
    name: String(body.name || "").trim(),
    quantity: body.quantity,
    unitPrice: body.unitPrice,
    imageUrl
  };
}

exports.listProducts = async (_req, res) => {
  const products = await Product.find().sort({ name: 1 }).lean();
  res.json(products);
};

exports.createProduct = async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";
    const product = await Product.create(productFields(req.body, imageUrl));
    res.status(201).json(product);
  } catch (error) {
    await removeUpload(req.file);
    throw error;
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const currentProduct = await Product.findById(req.params.id);
    if (!currentProduct) {
      await removeUpload(req.file);
      return res.status(404).json({ error: "Item not found." });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : currentProduct.imageUrl;
    Object.assign(currentProduct, productFields(req.body, imageUrl));
    await currentProduct.save();
    res.json(currentProduct);
  } catch (error) {
    await removeUpload(req.file);
    throw error;
  }
};

async function removeUpload(file) {
  if (!file) return;
  try {
    await fs.promises.unlink(file.path);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to remove an unused product image:", error);
    }
  }
}
