import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiShoppingBag, HiXCircle } from "react-icons/hi2";
import { fetchUserOrders, cancelOrder } from "../redux/slices/orderSlice";
import {
  ORDER_STATUS_COLORS,
  PAYMENT_STATUS_COLORS,
  ORDER_STATUS_STEPS,
} from "../utils/constants";
import toast from "react-hot-toast";

const OrderHistory = () => {
  const dispatch = useDispatch();
  const { items: orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchUserOrders());
  }, [dispatch]);

  const handleCancel = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await dispatch(cancelOrder(orderId)).unwrap();
      toast.success("Order cancelled and stock restored");
    } catch (err) {
      toast.error(err || "Cannot cancel order");
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="skeleton h-8 w-48 mb-8" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-40 rounded-2xl mb-4" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="section-title mb-8"
      >
        My Orders
      </motion.h1>

      {orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 bg-white rounded-2xl border border-gray-100"
        >
          <HiShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#1E2336]">No orders yet</h2>
          <p className="text-gray-500 mt-2">
            Your order history and tracking will appear here
          </p>
        </motion.div>
      ) : (
        <div className="space-y-5">
          {orders.map((order, idx) => {
            const stepIndex = ORDER_STATUS_STEPS.indexOf(order.orderStatus);
            const canCancel = ["pending", "confirmed", "processing"].includes(
              order.orderStatus
            );

            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="card p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-gray-500 font-mono">
                      ORDER #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}{" "}
                      · Payment:{" "}
                      <span className="font-semibold uppercase">
                        {order.paymentMethod || "cod"}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`badge ${
                        PAYMENT_STATUS_COLORS[order.paymentStatus]
                      }`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                    <span
                      className={`badge ${
                        ORDER_STATUS_COLORS[order.orderStatus]
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Order Tracking Stepper */}
                {order.orderStatus !== "cancelled" && (
                  <div className="py-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500 mb-1.5">
                      {ORDER_STATUS_STEPS.map((step, i) => (
                        <span
                          key={step}
                          className={`capitalize ${
                            i <= stepIndex ? "text-[#F97316]" : "text-gray-400"
                          }`}
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#F97316] rounded-full transition-all duration-500"
                        style={{
                          width: `${
                            ((Math.max(stepIndex, 0) + 1) /
                              ORDER_STATUS_STEPS.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {order.items?.map((item) => (
                    <div key={item._id} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-12 rounded-lg object-cover border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          ₹{item.price?.toLocaleString()} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#1E2336]">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {order.shippingAddress && (
                  <p className="text-xs text-gray-500 bg-[#F8F9FB] rounded-xl p-3">
                    <span className="font-semibold text-gray-700">
                      Ship to:{" "}
                    </span>
                    {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                    {order.shippingAddress.state} {order.shippingAddress.zipCode},{" "}
                    {order.shippingAddress.country}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-200">
                  <div>
                    <span className="text-xs text-gray-500 mr-2">Total:</span>
                    <span className="text-lg font-bold text-[#F97316]">
                      ₹{order.totalPrice?.toLocaleString()}
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      onClick={() => handleCancel(order._id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-2 rounded-full transition-colors"
                    >
                      <HiXCircle className="w-4 h-4" /> Cancel Order
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
