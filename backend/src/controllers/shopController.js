const Shop = require("../models/Shop");

exports.listShops = async (_req, res) => {
  const shops = await Shop.find().sort({ name: 1 }).lean();
  res.json(shops);
};

exports.createShop = async (req, res) => {
  const shop = await Shop.create({ name: String(req.body.name || "").trim() });
  res.status(201).json(shop);
};
