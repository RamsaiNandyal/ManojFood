const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant");
const razorpay = require("../utils/razorpay");

const DELIVERY_FEE = 25;
const PLATFORM_FEE = 5;

// @desc   Create a new order + Razorpay order (server recomputes prices - never trust client totals)
// @route  POST /api/orders
// @access Private
const createOrder = asyncHandler(async (req, res) => {
  const { restaurantId, items, deliveryAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error("Cart is empty");
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isOpen) {
    res.status(400);
    throw new Error("Restaurant is currently unavailable");
  }

  // Recompute totals from DB prices, ignore any prices sent by the client
  const menuItemIds = items.map((i) => i.menuItem);
  const dbItems = await MenuItem.find({ _id: { $in: menuItemIds }, restaurant: restaurantId });

  if (dbItems.length !== menuItemIds.length) {
    res.status(400);
    throw new Error("One or more items are invalid for this restaurant");
  }

  const orderItems = items.map((cartItem) => {
    const dbItem = dbItems.find((d) => d._id.toString() === cartItem.menuItem);
    if (!dbItem.isAvailable) {
      res.status(400);
      throw new Error(`${dbItem.name} is currently unavailable`);
    }
    return {
      menuItem: dbItem._id,
      name: dbItem.name,
      price: dbItem.price,
      quantity: cartItem.quantity,
    };
  });

  const itemsTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (itemsTotal < restaurant.minOrderAmount) {
    res.status(400);
    throw new Error(`Minimum order amount is ₹${restaurant.minOrderAmount}`);
  }

  const totalAmount = itemsTotal + DELIVERY_FEE + PLATFORM_FEE;

  const order = await Order.create({
    user: req.user._id,
    restaurant: restaurant._id,
    items: orderItems,
    itemsTotal,
    deliveryFee: DELIVERY_FEE,
    platformFee: PLATFORM_FEE,
    totalAmount,
    deliveryAddress,
    paymentMethod: paymentMethod === "cod" ? "cod" : "razorpay",
  });

  // Cash on delivery: order is placed, nothing further needed from payment gateway
  if (order.paymentMethod === "cod") {
    order.status = "confirmed";
    await order.save();
    return res.status(201).json({ success: true, data: { order } });
  }

  // Razorpay flow: create a Razorpay order tied to our internal order via receipt
  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(totalAmount * 100), // paise
    currency: "INR",
    receipt: order._id.toString(),
    notes: { orderId: order._id.toString(), userId: req.user._id.toString() },
  });

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(201).json({
    success: true,
    data: {
      order,
      razorpay: {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    },
  });
});

// @desc   Verify Razorpay payment signature and mark order paid
// @route  POST /api/orders/:id/verify-payment
// @access Private
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to modify this order");
  }
  if (order.razorpayOrderId !== razorpay_order_id) {
    res.status(400);
    throw new Error("Order mismatch");
  }

  // HMAC-SHA256 signature verification per Razorpay docs — this is the source of truth for payment success
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    order.paymentStatus = "failed";
    await order.save();
    res.status(400);
    throw new Error("Payment verification failed");
  }

  order.paymentStatus = "paid";
  order.status = "confirmed";
  order.razorpayPaymentId = razorpay_payment_id;
  order.razorpaySignature = razorpay_signature;
  await order.save();

  res.json({ success: true, data: order });
});

// @desc   Get logged-in user's orders
// @route  GET /api/orders/my
// @access Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("restaurant", "name image")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, data: orders });
});

// @desc   Get single order by id (must belong to requester)
// @route  GET /api/orders/:id
// @access Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("restaurant", "name image address");
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to view this order");
  }

  // Dynamic status update simulation based on time elapsed since creation
  if (order.status !== "cancelled" && order.status !== "delivered") {
    const secondsElapsed = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000);
    let currentStatus = "confirmed";
    if (secondsElapsed >= 90) {
      currentStatus = "delivered";
    } else if (secondsElapsed >= 45) {
      currentStatus = "out_for_delivery";
    } else if (secondsElapsed >= 20) {
      currentStatus = "preparing";
    }
    
    if (order.status !== currentStatus) {
      order.status = currentStatus;
      await order.save();
    }
  }

  res.json({ success: true, data: order });
});

module.exports = { createOrder, verifyPayment, getMyOrders, getOrderById };
