const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const orderController = require("../controllers/orderController");

const router = express.Router();

router.get("/", asyncHandler(orderController.listOrders));
router.get("/sales-summary", asyncHandler(orderController.getSalesSummary));
router.post("/", asyncHandler(orderController.createOrder));
router.patch("/:id/invoice-number", asyncHandler(orderController.updateInvoiceNumber));
router.patch("/:id/payment-status", asyncHandler(orderController.updatePaymentStatus));

module.exports = router;
