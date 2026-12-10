import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { fetchAllOrders, updateOrderStatus } from "../../redux/slices/orderSlice";
import AdminLayout from "../../components/admin/AdminLayout";
import OrderTable from "../../components/admin/OrderTable";
import Pagination from "../../components/ui/Pagination";
import toast from "react-hot-toast";

const ManageOrders = () => {
  const dispatch = useDispatch();
  const { allOrders, loading, page, pages } = useSelector((state) => state.orders);
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAllOrders({ page: currentPage, status, search }));
  }, [dispatch, currentPage, status, search]);

  const handleStatusChange = async (id, updates) => {
    try {
      await dispatch(updateOrderStatus({ id, updates })).unwrap();
      toast.success("Order status updated!");
    } catch (err) {
      toast.error(err || "Failed to update status");
    }
  };

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
          Manage Orders
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Track, filter, and update customer order statuses
        </p>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2.5 w-full sm:max-w-sm bg-[#F4F5F7] rounded-full px-4 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by customer or order ID..."
            className="bg-transparent text-sm text-[#1E2336] placeholder-gray-400 focus:outline-none w-full"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-[#F4F5F7] border border-gray-200 rounded-full px-4 py-2 text-xs font-semibold text-gray-700 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-16 rounded-lg" />
            ))}
          </div>
        ) : (
          <OrderTable orders={allOrders} onStatusChange={handleStatusChange} />
        )}
      </motion.div>

      <Pagination page={page} pages={pages} onPageChange={setCurrentPage} />
    </AdminLayout>
  );
};

export default ManageOrders;
