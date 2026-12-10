import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiCube, HiShoppingBag, HiUsers, HiCurrencyRupee } from "react-icons/hi2";
import { fetchAllOrders } from "../../redux/slices/orderSlice";
import { fetchProducts } from "../../redux/slices/productSlice";
import OrderTable from "../../components/admin/OrderTable";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { allOrders, total: totalOrders } = useSelector((state) => state.orders);
  const { total: totalProducts } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchAllOrders({ limit: 5 }));
    dispatch(fetchProducts({ limit: 1 }));
  }, [dispatch]);

  const totalRevenue = allOrders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const stats = [
    { icon: HiCurrencyRupee, label: "Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: "from-emerald-500 to-emerald-700" },
    { icon: HiShoppingBag, label: "Orders", value: totalOrders, color: "from-blue-500 to-blue-700" },
    { icon: HiCube, label: "Products", value: totalProducts, color: "from-purple-500 to-purple-700" },
    { icon: HiUsers, label: "Customers", value: new Set(allOrders.map((o) => o.user?._id)).size, color: "from-amber-500 to-amber-700" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title">
          Admin Dashboard
        </motion.h1>
        <div className="flex gap-3">
          <Link to="/admin/products" className="btn-primary text-sm py-2">Manage Products</Link>
          <Link to="/admin/orders" className="btn-secondary text-sm py-2">All Orders</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-6"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-4`}>
              <s.icon className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-surface-100">{s.value}</p>
            <p className="text-sm text-surface-400 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-surface-100">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
            View All
          </Link>
        </div>
        <OrderTable orders={allOrders.slice(0, 5)} />
      </motion.div>
    </div>
  );
};

export default Dashboard;
