import Razorpay from "razorpay";
import crypto from "crypto";
import Cart from "../models/Cart.js";

const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return (
    keyId &&
    keySecret &&
    keyId !== "rzp_test_yourkeyid" &&
    keySecret !== "your_razorpay_secret"
  );
};

let razorpay;
const getRazorpay = () => {
  if (!isRazorpayConfigured()) {
    const err = new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env, or use Cash on Delivery."
    );
    err.statusCode = 503;
    throw err;
  }
  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
};

export const createRazorpayOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOrCreateByUserId(req.user._id);
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error("Cart is empty");
    }

    // Calculate payable total strictly from DB cart prices
    const subtotal = cart.items.reduce((sum, item) => {
      const unitPrice =
        item.product.discountPrice && item.product.discountPrice < item.product.price
          ? item.product.discountPrice
          : item.product.price;
      return sum + unitPrice * item.quantity;
    }, 0);
    const shipping = subtotal > 999 ? 0 : 99;
    const totalAmount = subtotal + shipping;

    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await getRazorpay().orders.create(options);

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    if (!isRazorpayConfigured()) {
      res.status(503);
      throw new Error("Razorpay is not configured on the server");
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      res.json({
        success: true,
        message: "Payment verified successfully",
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }
  } catch (error) {
    next(error);
  }
};
