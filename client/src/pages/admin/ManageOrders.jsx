import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { fetchAllOrders, updateOrderStatus } from "../../redux/slices/orderSlice";
import OrderTable from "../../components/admin/OrderTable";
import Pagination from "../../components/ui/Pagination";
import toast from "react-hot-toast";

const ManageOrders = () => {
  const dispatch = useDispatch();
  const { allOrders, loading, page, pages } = useSelector((state) => state.orders);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchAllOrders({ page: currentPage }));
  }, [dispatch, currentPage]);

  const handleStatusChange = async (id, updates) => {
    try {
      await dispatch(updateOrderStatus({ id, updates })).unwrap();
      toast.success("Order status updated!");
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title mb-8">
        Manage Orders
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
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
    </div>
  );
};

export default ManageOrders;
