import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../api/axios";
import toast from "react-hot-toast";

const ManageInventory = () => {
  const [products, setProducts] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: { limit: 100 } });
      setProducts(data.products || []);
      const drafts = {};
      for (const p of data.products || []) {
        drafts[p._id] = p.stock;
      }
      setStockDrafts(drafts);
    } catch {
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSaveStock = async (id) => {
    const stock = parseInt(stockDrafts[id], 10);
    if (!Number.isFinite(stock) || stock < 0) {
      toast.error("Stock must be 0 or greater");
      return;
    }
    try {
      await api.patch(`/admin/products/${id}/stock`, { stock });
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? { ...p, stock } : p))
      );
      toast.success("Stock updated!");
    } catch (err) {
      toast.error(err.message || "Failed to update stock");
    }
  };

  const filtered = products.filter((p) => {
    if (filter === "low") return p.stock > 0 && p.stock <= 10;
    if (filter === "out") return p.stock === 0;
    return true;
  });

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
            Inventory Management
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Monitor stock levels, low-stock alerts, and update quantities
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { key: "all", label: `All (${products.length})` },
            {
              key: "low",
              label: `Low Stock (${products.filter((p) => p.stock > 0 && p.stock <= 10).length})`,
            },
            {
              key: "out",
              label: `Out of Stock (${products.filter((p) => p.stock === 0).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                filter === tab.key
                  ? "bg-[#F97316] text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-12 rounded-xl" />
            ))}
          </div>
        ) : (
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
                    Status
                  </th>
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Stock Quantity
                  </th>
                  <th className="text-right py-3.5 px-4 font-semibold text-gray-700">
                    Save
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                        <span className="font-semibold text-[#1E2336]">
                          {p.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{p.category}</td>
                    <td className="py-3 px-4">
                      {p.stock === 0 ? (
                        <span className="badge bg-red-100 text-red-700">
                          Out of Stock
                        </span>
                      ) : p.stock <= 10 ? (
                        <span className="badge bg-amber-100 text-amber-700">
                          Low Stock
                        </span>
                      ) : (
                        <span className="badge bg-emerald-100 text-emerald-700">
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        min={0}
                        value={stockDrafts[p._id] ?? p.stock}
                        onChange={(e) =>
                          setStockDrafts((prev) => ({
                            ...prev,
                            [p._id]: e.target.value,
                          }))
                        }
                        className="w-24 bg-[#F4F5F7] border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#1E2336]"
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleSaveStock(p._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" /> Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageInventory;
