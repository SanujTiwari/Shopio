import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiLockClosed, HiCreditCard } from "react-icons/hi2";
import { createOrder } from "../redux/slices/orderSlice";
import { resetCart } from "../redux/slices/cartSlice";
import useRazorpay from "../hooks/useRazorpay";
import toast from "react-hot-toast";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const { processPayment, loading: paymentLoading } = useRazorpay();

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isAddressValid = address.street && address.city && address.state && address.zipCode && address.country;

  const handleCashOnDelivery = async () => {
    if (!isAddressValid) {
      toast.error("Please fill in all address fields");
      return;
    }
    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    try {
      await dispatch(
        createOrder({
          shippingAddress: address,
        })
      ).unwrap();
      dispatch(resetCart());
      toast.success("Order placed with Cash on Delivery!");
      navigate("/orders");
    } catch {
      toast.error("Failed to place order");
    }
  };

  const handlePayment = async () => {
    if (!isAddressValid) {
      toast.error("Please fill in all address fields");
      return;
    }

    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    processPayment({
      amount: total,
      userInfo: user,
      onSuccess: async (paymentData) => {
        try {
          await dispatch(
            createOrder({
              shippingAddress: address,
              razorpayOrderId: paymentData.razorpayOrderId,
              razorpayPaymentId: paymentData.razorpayPaymentId,
              razorpaySignature: paymentData.razorpaySignature,
            })
          ).unwrap();
          dispatch(resetCart());
          toast.success("Order placed successfully!");
          navigate("/orders");
        } catch {
          toast.error("Failed to create order");
        }
      },
      onFailure: (msg) => {
        toast.error(msg || "Payment failed");
      },
    });
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="section-title mb-8"
      >
        Checkout
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6"
          >
            <h3 className="text-lg font-bold text-surface-100 mb-5">Shipping Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Street Address</label>
                <input name="street" value={address.street} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">City</label>
                <input name="city" value={address.city} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">State</label>
                <input name="state" value={address.state} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">ZIP Code</label>
                <input name="zipCode" value={address.zipCode} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Country</label>
                <input name="country" value={address.country} onChange={handleChange} className="input-field" required />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h3 className="text-lg font-bold text-surface-100 mb-4">Order Items</h3>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item._id} className="flex items-center gap-4 py-2">
                  <img src={item.product?.image} alt={item.product?.title} className="w-14 h-14 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-200 truncate">{item.product?.title}</p>
                    <p className="text-xs text-surface-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-surface-100">
                    ₹{((item.product?.price || 0) * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6 sticky top-28 space-y-4"
          >
            <h3 className="text-lg font-bold text-surface-100">Payment Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-surface-300">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-surface-300">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-accent-cyan" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-surface-700/50 pt-3 flex justify-between text-lg font-bold text-surface-100">
                <span>Total</span>
                <span className="gradient-text">₹{total.toLocaleString()}</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePayment}
              disabled={!isAddressValid || paymentLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4"
            >
              {paymentLoading ? (
                "Processing..."
              ) : (
                <>
                  <HiCreditCard className="w-5 h-5" />
                  Pay with Razorpay
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCashOnDelivery}
              disabled={!isAddressValid || paymentLoading}
              className="btn-secondary w-full flex items-center justify-center gap-2 py-3.5 text-sm"
            >
              Cash on Delivery (Place Order)
            </motion.button>

            <div className="flex items-center justify-center gap-2 text-xs text-surface-500">
              <HiLockClosed className="w-3 h-3" />
              Secured by Razorpay
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
