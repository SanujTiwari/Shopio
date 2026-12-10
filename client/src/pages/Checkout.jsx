import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiLockClosed, HiCreditCard, HiBanknotes } from "react-icons/hi2";
import { createOrder } from "../redux/slices/orderSlice";
import { resetCart } from "../redux/slices/cartSlice";
import { getProfile } from "../redux/slices/authSlice";
import useRazorpay from "../hooks/useRazorpay";
import toast from "react-hot-toast";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.cart);
  const { user, profile } = useSelector((state) => state.auth);
  const { processPayment, loading: paymentLoading } = useRazorpay();

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });

  useEffect(() => {
    if (user && !profile) {
      dispatch(getProfile());
    }
  }, [user, profile, dispatch]);

  useEffect(() => {
    if (profile?.address) {
      setAddress((prev) => ({
        street: prev.street || profile.address.street || "",
        city: prev.city || profile.address.city || "",
        state: prev.state || profile.address.state || "",
        zipCode: prev.zipCode || profile.address.zipCode || "",
        country: prev.country || profile.address.country || "India",
      }));
    }
  }, [profile]);

  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.product?.discountPrice && item.product.discountPrice < item.product.price
        ? item.product.discountPrice
        : item.product?.price || 0;
    return sum + unitPrice * item.quantity;
  }, 0);

  const discountSaved = items.reduce((sum, item) => {
    if (
      item.product?.discountPrice &&
      item.product.discountPrice < item.product.price
    ) {
      return sum + (item.product.price - item.product.discountPrice) * item.quantity;
    }
    return sum;
  }, 0);

  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const isAddressValid =
    address.street?.trim() &&
    address.city?.trim() &&
    address.state?.trim() &&
    address.zipCode?.trim() &&
    address.country?.trim();

  const handlePlaceOrder = async () => {
    if (submitting || paymentLoading) return;
    if (!isAddressValid) {
      toast.error("Please fill in all shipping address fields");
      return;
    }
    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    if (paymentMethod === "cod") {
      setSubmitting(true);
      try {
        await dispatch(
          createOrder({
            shippingAddress: address,
            paymentMethod: "cod",
          })
        ).unwrap();
        dispatch(resetCart());
        toast.success("Order placed with Cash on Delivery!");
        navigate("/orders");
      } catch (err) {
        toast.error(err || "Failed to place order");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    processPayment({
      amount: total,
      userInfo: user,
      onSuccess: async (paymentData) => {
        setSubmitting(true);
        try {
          await dispatch(
            createOrder({
              shippingAddress: address,
              paymentMethod: "razorpay",
              razorpayOrderId: paymentData.razorpayOrderId,
              razorpayPaymentId: paymentData.razorpayPaymentId,
              razorpaySignature: paymentData.razorpaySignature,
            })
          ).unwrap();
          dispatch(resetCart());
          toast.success("Payment verified & order placed!");
          navigate("/orders");
        } catch (err) {
          toast.error(err || "Failed to create order");
        } finally {
          setSubmitting(false);
        }
      },
      onFailure: (msg) => {
        toast.error(msg || "Online payment failed or not configured");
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
          {/* Customer Info */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-[#1E2336] mb-3">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-500">Name</p>
                <p className="font-semibold text-[#1E2336]">{user?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-semibold text-[#1E2336]">{user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-semibold text-[#1E2336]">
                  {profile?.phone || "Not set (update in Profile)"}
                </p>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6"
          >
            <h3 className="text-lg font-bold text-[#1E2336] mb-5">
              Shipping Address
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Street Address
                </label>
                <input
                  name="street"
                  value={address.street}
                  onChange={handleChange}
                  placeholder="House / Flat No., Street, Landmark"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  City
                </label>
                <input
                  name="city"
                  value={address.city}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  State
                </label>
                <input
                  name="state"
                  value={address.state}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  ZIP Code
                </label>
                <input
                  name="zipCode"
                  value={address.zipCode}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Country
                </label>
                <input
                  name="country"
                  value={address.country}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>
            </div>
          </motion.div>

          {/* Payment Method Selection */}
          <div className="card p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#1E2336]">Payment Method</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  paymentMethod === "cod"
                    ? "border-[#F97316] bg-orange-50/50 ring-2 ring-orange-500/15"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <HiBanknotes className="w-6 h-6 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#1E2336]">
                    Cash on Delivery
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Pay with cash or UPI upon delivery
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("razorpay")}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  paymentMethod === "razorpay"
                    ? "border-[#F97316] bg-orange-50/50 ring-2 ring-orange-500/15"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <HiCreditCard className="w-6 h-6 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#1E2336]">
                    Online Payment (Razorpay)
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Cards, UPI, NetBanking (requires Razorpay keys)
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Order Items */}
          <div className="card p-6">
            <h3 className="text-lg font-bold text-[#1E2336] mb-4">Order Items</h3>
            <div className="space-y-3">
              {items.map((item) => {
                const unitPrice =
                  item.product?.discountPrice &&
                  item.product.discountPrice < item.product.price
                    ? item.product.discountPrice
                    : item.product?.price || 0;
                return (
                  <div key={item._id} className="flex items-center gap-4 py-2">
                    <img
                      src={item.product?.image}
                      alt={item.product?.title}
                      className="w-14 h-14 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {item.product?.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        ₹{unitPrice.toLocaleString()} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#1E2336]">
                      ₹{(unitPrice * item.quantity).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 sticky top-24 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#1E2336]">Payment Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              {discountSaved > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-₹{discountSaved.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-emerald-600 font-semibold" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between text-lg font-bold text-[#1E2336]">
                <span>Payable Total</span>
                <span className="text-[#F97316]">₹{total.toLocaleString()}</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePlaceOrder}
              disabled={!isAddressValid || submitting || paymentLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4"
            >
              {submitting || paymentLoading
                ? "Processing Order..."
                : paymentMethod === "cod"
                ? `Place Order (COD) — ₹${total.toLocaleString()}`
                : `Pay ₹${total.toLocaleString()} with Razorpay`}
            </motion.button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
              <HiLockClosed className="w-3.5 h-3.5" />
              Server-verified prices & stock protection
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
