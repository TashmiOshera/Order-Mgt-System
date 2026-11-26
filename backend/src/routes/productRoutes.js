const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const uploadProductImage = require("../middleware/uploadProductImage");
const validateProductImage = require("../middleware/validateProductImage");
const productController = require("../controllers/productController");

const router = express.Router();

router.get("/", asyncHandler(productController.listProducts));
router.post("/", uploadProductImage.single("image"), validateProductImage, asyncHandler(productController.createProduct));
router.put("/:id", uploadProductImage.single("image"), validateProductImage, asyncHandler(productController.updateProduct));

module.exports = router;
