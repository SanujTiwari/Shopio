import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

export const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const cart = await Cart.findOrCreateByUserId(req.user._id);

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error("Cart is empty");
    }

    const items = cart.items.map((item) => ({
      product: item.product._id,
      title: item.product.title,
      price: item.product.price,
      image: item.product.image,
      quantity: item.quantity,
    }));

    const totalPrice = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.createFromCart({
      userId: req.user._id,
      items,
      shippingAddress,
      totalPrice,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    res.status(201).json(order);
  } catch (error) {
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

export const getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await Order.findAll({ page, limit });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const updatedOrder = await Order.updateStatus(req.params.id, {
      orderStatus: req.body.orderStatus,
      paymentStatus: req.body.paymentStatus,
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
