import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, Search, ArrowLeft } from "lucide-react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../redux/slices/productSlice";
import ProductForm from "../../components/admin/ProductForm";
import Pagination from "../../components/ui/Pagination";
import toast from "react-hot-toast";

const ManageProducts = () => {
  const dispatch = useDispatch();
  const { items, loading, page, pages, total } = useSelector(
    (state) => state.products
  );
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchProducts({ page: currentPage, limit: 10, search }));
  }, [dispatch, currentPage, search]);

  const handleCreate = async (data) => {
    try {
      await dispatch(createProduct(data)).unwrap();
      toast.success("Item added successfully!");
      setShowForm(false);
      dispatch(fetchProducts({ page: 1, limit: 10, search }));
    } catch (err) {
      toast.error(err || "Failed to create product");
    }
  };

  const handleUpdate = async (data) => {
    try {
      await dispatch(
        updateProduct({ id: editingProduct._id, updates: data })
      ).unwrap();
      toast.success("Item updated successfully!");
      setEditingProduct(null);
    } catch (err) {
      toast.error(err || "Failed to update product");
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Remove "${title}" from store?`)) return;
    try {
      await dispatch(deleteProduct(id)).unwrap();
      toast.success("Item removed!");
    } catch (err) {
      toast.error(err || "Failed to delete product");
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#F97316] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
            Admin Panel — Manage Items
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Add, edit, or remove store products ({total} total items)
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingProduct(null);
          }}
          className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Close Form" : "Add New Item"}
        </button>
      </div>

      <AnimatePresence>
        {(showForm || editingProduct) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <ProductForm
              product={editingProduct}
              onSubmit={editingProduct ? handleUpdate : handleCreate}
              onCancel={() => {
                setShowForm(false);
                setEditingProduct(null);
              }}
              loading={loading}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search products by name or description..."
          className="w-full text-sm text-[#1E2336] placeholder-gray-400 focus:outline-none"
        />
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-[#F8F9FB]">
                <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                  Product
                </th>
                <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                  Category
                </th>
                <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                  Price
                </th>
                <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                  Stock
                </th>
                <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                  Featured
                </th>
                <th className="text-right py-3.5 px-4 font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((p, idx) => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.02 }}
                  className="border-b border-gray-100 hover:bg-orange-50/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-11 h-11 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <span className="font-semibold text-[#1E2336] truncate max-w-[240px]">
                        {p.title}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{p.category}</td>
                  <td className="py-3 px-4 font-bold text-[#1E2336]">
                    ₹{p.price.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        p.stock > 0 ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {p.featured ? (
                      <span className="badge bg-orange-100 text-[#F97316]">
                        Featured
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setShowForm(false);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-orange-100 hover:text-[#F97316] transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p._id, p.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-gray-500 text-sm"
                  >
                    No products found. Click "Add New Item" to add one!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} pages={pages} onPageChange={setCurrentPage} />
    </div>
  );
};

export default ManageProducts;
