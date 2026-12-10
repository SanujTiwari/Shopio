import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CATEGORIES } from "../../utils/constants";
import api from "../../api/axios";

const ProductForm = ({ product, onSubmit, onCancel, loading }) => {
  const [categories, setCategories] = useState(CATEGORIES);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    discountPrice: "",
    category: "Electronics",
    image: "",
    stock: "",
    ratings: 0,
    featured: false,
  });

  useEffect(() => {
    api
      .get("/products/categories")
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (product) {
      setForm({
        title: product.title || "",
        description: product.description || "",
        price: product.price ?? "",
        discountPrice: product.discountPrice ?? "",
        category: product.category || "Electronics",
        image: product.image || "",
        stock: product.stock ?? "",
        ratings: product.ratings || 0,
        featured: product.featured || false,
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      price: parseFloat(form.price),
      discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : null,
      stock: parseInt(form.stock, 10),
      ratings: parseFloat(form.ratings) || 0,
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="card p-6 space-y-5"
    >
      <h3 className="text-xl font-bold text-[#1E2336]">
        {product ? "Edit Product" : "Add New Product"}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Title
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Category
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="input-field"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Price (₹)
          </label>
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            required
            min="0"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Discounted Price (₹, optional)
          </label>
          <input
            name="discountPrice"
            type="number"
            value={form.discountPrice}
            onChange={handleChange}
            min="0"
            placeholder="Leave empty if no discount"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Stock
          </label>
          <input
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
            required
            min="0"
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Ratings (0-5)
          </label>
          <input
            name="ratings"
            type="number"
            value={form.ratings}
            onChange={handleChange}
            min="0"
            max="5"
            step="0.1"
            className="input-field"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Image URL
          </label>
          <div className="flex items-center gap-3">
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              required
              className="input-field flex-1"
            />
            {form.image && (
              <img
                src={form.image}
                alt="Preview"
                className="w-12 h-12 rounded-xl object-cover border border-gray-200 shrink-0"
              />
            )}
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={3}
            className="input-field resize-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={handleChange}
            id="featured"
            className="w-4 h-4 rounded border-gray-300 text-[#F97316] focus:ring-[#F97316]"
          />
          <label htmlFor="featured" className="text-sm font-medium text-gray-700">
            Featured Product
          </label>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Saving..." : product ? "Update Product" : "Create Product"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
      </div>
    </motion.form>
  );
};

export default ProductForm;
