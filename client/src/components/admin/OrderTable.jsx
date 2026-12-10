import { motion } from "framer-motion";
import { ORDER_STATUS_COLORS, PAYMENT_STATUS_COLORS } from "../../utils/constants";

const OrderTable = ({ orders, onStatusChange, showUser = true }) => {
  const statusOptions = ["processing", "shipped", "delivered", "cancelled"];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-700/50">
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Order ID</th>
            {showUser && <th className="text-left py-3 px-4 font-semibold text-surface-300">Customer</th>}
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Items</th>
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Total</th>
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Payment</th>
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Status</th>
            <th className="text-left py-3 px-4 font-semibold text-surface-300">Date</th>
            {onStatusChange && <th className="text-left py-3 px-4 font-semibold text-surface-300">Action</th>}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => (
            <motion.tr
              key={order._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.03 }}
              className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors"
            >
              <td className="py-3 px-4 font-mono text-xs text-surface-400">
                {order._id.slice(-8)}
              </td>
              {showUser && (
                <td className="py-3 px-4">
                  <p className="font-medium text-surface-200">{order.user?.name}</p>
                  <p className="text-xs text-surface-500">{order.user?.email}</p>
                </td>
              )}
              <td className="py-3 px-4 text-surface-300">{order.items?.length} items</td>
              <td className="py-3 px-4 font-semibold text-surface-100">
                ₹{order.totalPrice?.toLocaleString()}
              </td>
              <td className="py-3 px-4">
                <span className={`badge ${PAYMENT_STATUS_COLORS[order.paymentStatus]}`}>
                  {order.paymentStatus}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className={`badge ${ORDER_STATUS_COLORS[order.orderStatus]}`}>
                  {order.orderStatus}
                </span>
              </td>
              <td className="py-3 px-4 text-surface-400 text-xs">
                {new Date(order.createdAt).toLocaleDateString()}
              </td>
              {onStatusChange && (
                <td className="py-3 px-4">
                  <select
                    value={order.orderStatus}
                    onChange={(e) => onStatusChange(order._id, { orderStatus: e.target.value })}
                    className="input-field text-xs py-1.5 px-2"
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
        <p className="text-center py-10 text-surface-500">No orders found</p>
      )}
    </div>
  );
};

export default OrderTable;
