import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiShoppingBag } from "react-icons/hi2";
import { fetchUserOrders } from "../redux/slices/orderSlice";
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from "../utils/constants";

const OrderHistory = () => {
  const dispatch = useDispatch();
  const { items: orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchUserOrders());
  }, [dispatch]);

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
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title mb-8">
        My Orders
      </motion.h1>

      {orders.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <HiShoppingBag className="w-16 h-16 text-surface-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-surface-300">No orders yet</h2>
          <p className="text-surface-500 mt-2">Your order history will appear here</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, idx) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="card p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-surface-500 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-surface-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`badge ${PAYMENT_STATUS_COLORS[order.paymentStatus]}`}>
                    {order.paymentStatus}
                  </span>
                  <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {order.items?.map((item) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-surface-200 truncate">{item.title}</p>
                      <p className="text-xs text-surface-500">
                        ₹{item.price?.toLocaleString()} × {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-surface-700/50">
                <span className="text-sm text-surface-400">Total</span>
                <span className="text-lg font-bold gradient-text">
                  ₹{order.totalPrice?.toLocaleString()}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
