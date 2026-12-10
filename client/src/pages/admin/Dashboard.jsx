import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import OrderTable from "../../components/admin/OrderTable";
import api from "../../api/axios";
import toast from "react-hot-toast";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await api.get("/admin/stats");
        setStats(data);
      } catch (err) {
        toast.error(err.message || "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const statCards = stats
    ? [
        {
          icon: IndianRupee,
          label: "Total Revenue",
          value: `₹${stats.totalRevenue.toLocaleString()}`,
          bg: "bg-emerald-50 text-emerald-600",
        },
        {
          icon: ShoppingBag,
          label: "Total Orders",
          value: stats.totalOrders,
          bg: "bg-blue-50 text-blue-600",
        },
        {
          icon: Users,
          label: "Customers",
          value: stats.totalCustomers,
          bg: "bg-purple-50 text-purple-600",
        },
        {
          icon: Package,
          label: "Products",
          value: stats.totalProducts,
          bg: "bg-orange-50 text-[#F97316]",
        },
        {
          icon: Clock,
          label: "Pending / Active",
          value: stats.pendingOrders,
          bg: "bg-amber-50 text-amber-600",
        },
        {
          icon: CheckCircle2,
          label: "Delivered Orders",
          value: stats.deliveredOrders,
          bg: "bg-emerald-50 text-emerald-600",
        },
        {
          icon: AlertTriangle,
          label: "Out of Stock",
          value: stats.outOfStockCount,
          bg: "bg-red-50 text-red-600",
        },
      ]
    : [];

  const maxCatRevenue =
    stats?.revenueByCategory?.reduce((m, c) => Math.max(m, c.revenue), 1) || 1;

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
            Store Overview
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Live analytics from your PostgreSQL database
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/admin/products" className="btn-primary text-sm py-2.5">
            + Add / Manage Items
          </Link>
          <Link to="/admin/orders" className="btn-secondary text-sm py-2.5">
            Manage Orders
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-5 flex items-center gap-4"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#1E2336]">{s.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Category */}
            <div className="card p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#1E2336]">
                Sales by Category
              </h2>
              {stats?.revenueByCategory?.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No sales recorded yet. Place an order to see revenue analytics.
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.revenueByCategory.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-gray-700">
                        <span>{item.category}</span>
                        <span>₹{item.revenue.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#F97316] rounded-full"
                          style={{
                            width: `${Math.max(
                              6,
                              (item.revenue / maxCatRevenue) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low-Stock Alerts */}
            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#1E2336]">
                  Low-Stock Products (≤ 10)
                </h2>
                <Link
                  to="/admin/inventory"
                  className="text-xs font-semibold text-[#F97316] hover:underline"
                >
                  Manage Inventory →
                </Link>
              </div>
              {stats?.lowStockProducts?.length === 0 ? (
                <p className="text-sm text-emerald-600 font-medium">
                  All products are well-stocked!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {stats.lowStockProducts.slice(0, 5).map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F9FB]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1E2336] truncate">
                            {p.title}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            {p.category}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          p.stock === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {p.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#1E2336]">
                Recent Orders
              </h2>
              <Link
                to="/admin/orders"
                className="text-sm font-semibold text-[#F97316] hover:underline"
              >
                View All
              </Link>
            </div>
            <OrderTable orders={stats?.recentOrders || []} />
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default Dashboard;
