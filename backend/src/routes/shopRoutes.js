const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const shopController = require("../controllers/shopController");

const router = express.Router();

router.get("/", asyncHandler(shopController.listShops));
router.post("/", asyncHandler(shopController.createShop));

module.exports = router;
