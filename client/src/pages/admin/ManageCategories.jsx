import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../api/axios";
import toast from "react-hot-toast";

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState(null);

  const loadCategories = async () => {
    try {
      const { data } = await api.get("/admin/categories");
      setCategories(data);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing._id}`, { name, description });
        toast.success("Category updated!");
        setEditing(null);
      } else {
        await api.post("/admin/categories", { name, description });
        toast.success("Category created!");
      }
      setName("");
      setDescription("");
      loadCategories();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat._id}`);
      toast.success("Category deleted!");
      loadCategories();
    } catch (err) {
      toast.error(err.message || "Could not delete category");
    }
  };

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
          Category Management
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Create, rename, or safely remove store categories
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Category Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Footwear"
            className="input-field text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="input-field text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary text-sm py-3 flex-1 inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" />
            {editing ? "Update" : "Add Category"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setName("");
                setDescription("");
              }}
              className="btn-secondary text-sm py-3"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-[#F8F9FB]">
              <th className="text-left py-3.5 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3.5 px-4 font-semibold text-gray-700">Description</th>
              <th className="text-left py-3.5 px-4 font-semibold text-gray-700">Products</th>
              <th className="text-right py-3.5 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat._id} className="border-b border-gray-100">
                <td className="py-3 px-4 font-semibold text-[#1E2336]">{cat.name}</td>
                <td className="py-3 px-4 text-gray-600">{cat.description || "—"}</td>
                <td className="py-3 px-4">
                  <span className="badge bg-gray-100 text-gray-700">
                    {cat.productCount} items
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditing(cat);
                        setName(cat.name);
                        setDescription(cat.description);
                      }}
                      className="p-2 rounded-lg text-gray-600 hover:text-[#F97316] hover:bg-orange-50"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default ManageCategories;
