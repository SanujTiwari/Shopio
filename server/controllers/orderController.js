import crypto from "crypto";
import Order from "../models/Order.js";

const VALID_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
const VALID_PAYMENT_STATUSES = ["pending", "paid", "failed"];

export const createOrder = async (req, res, next) => {
  try {
    const {
      shippingAddress,
      paymentMethod = "cod",
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.street?.trim() ||
      !shippingAddress.city?.trim() ||
      !shippingAddress.state?.trim() ||
      !shippingAddress.zipCode?.trim() ||
      !shippingAddress.country?.trim()
    ) {
      res.status(400);
      throw new Error("Complete shipping address is required");
    }

    let isVerifiedOnlinePayment = false;
    if (paymentMethod === "razorpay") {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400);
        throw new Error("Missing Razorpay payment verification details");
      }
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret || secret === "your_razorpay_secret") {
        res.status(503);
        throw new Error("Razorpay is not configured on the server");
      }
      const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      if (expectedSignature !== razorpaySignature) {
        res.status(400);
        throw new Error("Invalid payment signature");
      }
      isVerifiedOnlinePayment = true;
    } else if (paymentMethod !== "cod") {
      res.status(400);
      throw new Error("Unsupported payment method");
    }

    const order = await Order.createFromCart({
      userId: req.user._id,
      shippingAddress,
      paymentMethod,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      isVerifiedOnlinePayment,
    });

    res.status(201).json(order);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.findByUserId(req.user._id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (
      order.user.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      res.status(403);
      throw new Error("Not authorized");
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (order.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized");
    }

    if (!["pending", "confirmed", "processing"].includes(order.orderStatus)) {
      res.status(400);
      throw new Error(`Order cannot be cancelled once it is ${order.orderStatus}`);
    }

    const cancelled = await Order.updateStatus(order._id, {
      orderStatus: "cancelled",
    });
    res.json(cancelled);
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status || "";
    const search = req.query.search || "";

    const result = await Order.findAll({ page, limit, status, search });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus } = req.body;

    if (orderStatus && !VALID_ORDER_STATUSES.includes(orderStatus)) {
      res.status(400);
      throw new Error("Invalid order status");
    }
    if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
      res.status(400);
      throw new Error("Invalid payment status");
    }

    const updatedOrder = await Order.updateStatus(req.params.id, {
      orderStatus,
      paymentStatus,
    });

    if (!updatedOrder) {
      res.status(404);
      throw new Error("Order not found");
    }

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};
