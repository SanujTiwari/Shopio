import { motion } from "framer-motion";
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from "../../utils/constants";

const OrderTable = ({ orders, onStatusChange, showUser = true }) => {
  const statusOptions = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Order ID</th>
            {showUser && <th className="text-left py-3 px-4 font-semibold text-gray-700">Customer</th>}
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Items</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Total</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Payment</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
            {onStatusChange && <th className="text-left py-3 px-4 font-semibold text-gray-700">Update Status</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => (
            <motion.tr
              key={order._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.03 }}
              className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <td className="py-3 px-4 font-mono text-xs text-gray-600">
                #{order._id.slice(-8).toUpperCase()}
              </td>
              {showUser && (
                <td className="py-3 px-4">
                  <p className="font-medium text-gray-800">{order.user?.name}</p>
                  <p className="text-xs text-gray-500">{order.user?.email}</p>
                </td>
              )}
              <td className="py-3 px-4 text-gray-700">{order.items?.length} items</td>
              <td className="py-3 px-4 font-semibold text-[#1E2336]">
                ₹{order.totalPrice?.toLocaleString()}
              </td>
              <td className="py-3 px-4">
                <span className={`badge ${PAYMENT_STATUS_COLORS[order.paymentStatus]}`}>
                  {order.paymentMethod?.toUpperCase() || "COD"} · {order.paymentStatus}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
                  {order.orderStatus}
                </span>
              </td>
              <td className="py-3 px-4 text-gray-600 text-xs">
                {new Date(order.createdAt).toLocaleDateString()}
              </td>
              {onStatusChange && (
                <td className="py-3 px-4">
                  <select
                    value={order.orderStatus}
                    onChange={(e) => onStatusChange(order._id, { orderStatus: e.target.value })}
                    className="bg-[#F4F5F7] border border-gray-200 rounded-lg text-xs font-medium text-[#1E2336] py-1.5 px-2.5"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              )}
            </motion.tr>
          ))}
        </tbody>
      </table>

      {orders.length === 0 && (
        <p className="text-center py-10 text-gray-500">No orders found</p>
      )}
    </div>
  );
};

export default OrderTable;
