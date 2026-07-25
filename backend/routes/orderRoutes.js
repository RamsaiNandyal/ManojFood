const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { createOrder, verifyPayment, getMyOrders, getOrderById } = require("../controllers/orderController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  [
    body("restaurantId").notEmpty().withMessage("restaurantId is required"),
    body("items").isArray({ min: 1 }).withMessage("Cart must contain at least one item"),
    body("deliveryAddress.line1").notEmpty().withMessage("Delivery address is required"),
    body("deliveryAddress.city").notEmpty().withMessage("City is required"),
    body("deliveryAddress.pincode").notEmpty().withMessage("Pincode is required"),
  ],
  validate,
  createOrder
);

router.post("/:id/verify-payment", verifyPayment);
router.get("/my", getMyOrders);
router.get("/:id", getOrderById);

module.exports = router;
