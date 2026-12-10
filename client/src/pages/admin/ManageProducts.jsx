import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlus, HiPencil, HiTrash } from "react-icons/hi2";
import { fetchProducts, createProduct, updateProduct, deleteProduct } from "../../redux/slices/productSlice";
import ProductForm from "../../components/admin/ProductForm";
import Pagination from "../../components/ui/Pagination";
import toast from "react-hot-toast";

const ManageProducts = () => {
  const dispatch = useDispatch();
  const { items, loading, page, pages } = useSelector((state) => state.products);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchProducts({ page: currentPage, limit: 10 }));
  }, [dispatch, currentPage]);

  const handleCreate = async (data) => {
    try {
      await dispatch(createProduct(data)).unwrap();
      toast.success("Product created!");
      setShowForm(false);
    } catch (err) {
      toast.error(err || "Failed to create product");
    }
  };

  const handleUpdate = async (data) => {
    try {
      await dispatch(updateProduct({ id: editingProduct._id, updates: data })).unwrap();
      toast.success("Product updated!");
      setEditingProduct(null);
    } catch (err) {
      toast.error(err || "Failed to update product");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await dispatch(deleteProduct(id)).unwrap();
      toast.success("Product deleted!");
    } catch (err) {
      toast.error(err || "Failed to delete product");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title">
          Manage Products
        </motion.h1>
        <button onClick={() => { setShowForm(!showForm); setEditingProduct(null); }} className="btn-primary flex items-center gap-2 text-sm py-2">
          <HiPlus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <AnimatePresence>
        {(showForm || editingProduct) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-8">
            <ProductForm
              product={editingProduct}
              onSubmit={editingProduct ? handleUpdate : handleCreate}
              onCancel={() => { setShowForm(false); setEditingProduct(null); }}
              loading={loading}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700/50 bg-surface-800/30">
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Category</th>
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Price</th>
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Stock</th>
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Featured</th>
                <th className="text-left py-3 px-4 font-semibold text-surface-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p, idx) => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover" />
                      <span className="font-medium text-surface-200 truncate max-w-[200px]">{p.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-surface-400">{p.category}</td>
                  <td className="py-3 px-4 font-semibold text-surface-100">₹{p.price.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={p.stock > 0 ? "text-accent-cyan" : "text-accent-pink"}>{p.stock}</span>
                  </td>
                  <td className="py-3 px-4">
                    {p.featured && <span className="badge bg-accent-amber/20 text-accent-amber">Yes</span>}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      <button onClick={() => { setEditingProduct(p); setShowForm(false); }} className="p-2 rounded-lg text-surface-400 hover:text-primary-400 hover:bg-primary-500/10 transition-all">
                        <HiPencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg text-surface-400 hover:text-accent-pink hover:bg-red-500/10 transition-all">
                        <HiTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} pages={pages} onPageChange={setCurrentPage} />
    </div>
  );
};

export default ManageProducts;
