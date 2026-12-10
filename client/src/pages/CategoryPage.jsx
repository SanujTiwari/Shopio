import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { fetchProducts } from "../redux/slices/productSlice";
import {
  SIDEBAR_CATEGORIES,
  findCategoryBySlug,
} from "../utils/categoriesData";
import ProductCard from "../components/product/ProductCard";
import { ProductCardSkeleton } from "../components/ui/Skeleton";

const CategoryPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { items: products, loading, total } = useSelector(
    (state) => state.products
  );
  const [sort, setSort] = useState("newest");

  const category = findCategoryBySlug(slug);

  useEffect(() => {
    if (category) {
      dispatch(
        fetchProducts({
          category: category.dbCategory,
          sort,
          limit: 24,
        })
      );
    }
  }, [dispatch, category, sort]);

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl font-bold text-[#1E2336]">Category not found</h1>
        <p className="text-gray-500 text-sm">
          The category you are looking for does not exist.
        </p>
        <Link to="/categories" className="btn-primary inline-flex text-sm">
          Browse All Categories
        </Link>
      </div>
    );
  }

  const Icon = category.icon;

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar with active category highlighted */}
        <aside className="lg:col-span-3 xl:col-span-2 bg-white rounded-[20px] border border-gray-100 shadow-sm p-5">
          <div className="mb-4">
            <h2 className="text-[17px] font-bold text-[#1E2336]">Categories</h2>
            <div className="w-6 h-[2.5px] bg-[#F97316] rounded-full mt-1.5" />
          </div>

          <nav className="space-y-1">
            {SIDEBAR_CATEGORIES.map((cat) => {
              const CatIcon = cat.icon;
              const isActive = cat.slug === category.slug;
              return (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors group ${
                    isActive
                      ? "bg-[#FFF4ED] text-[#F97316] font-semibold"
                      : "text-gray-600 hover:text-[#F97316] hover:bg-orange-50/60"
                  }`}
                >
                  <CatIcon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? "text-[#F97316]"
                        : "text-gray-400 group-hover:text-[#F97316]"
                    }`}
                  />
                  <span className="truncate">{cat.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Right Category Content */}
        <div className="lg:col-span-9 xl:col-span-10 space-y-6">
          {/* Category Hero Banner */}
          <motion.div
            key={category.slug}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`rounded-[24px] bg-gradient-to-br ${category.gradient} p-7 sm:p-9 flex flex-col md:flex-row items-center justify-between gap-6`}
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 mb-3">
                <span
                  className={`inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${category.badgeClass}`}
                >
                  {category.badge}
                </span>
                <span className="text-xs font-medium text-gray-500">
                  {category.tagline}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-[#1E2336] flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#F97316] shrink-0">
                  <Icon className="w-6 h-6" />
                </span>
                {category.name}
              </h1>

              <p className="text-gray-600 text-sm sm:text-base mt-3 leading-relaxed">
                {category.description}
              </p>
            </div>

            <img
              src={category.image}
              alt={category.name}
              className="w-40 h-40 sm:w-48 sm:h-48 object-cover rounded-3xl shadow-lg shrink-0"
            />
          </motion.div>

          {/* Filter & Sort Bar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              Showing{" "}
              <span className="font-bold text-[#1E2336]">{total}</span>{" "}
              products in{" "}
              <span className="font-semibold text-[#F97316]">
                {category.name}
              </span>
            </p>

            <div className="flex items-center gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-[#F4F5F7] border border-gray-200 rounded-full px-4 py-2 text-xs font-medium text-gray-700 focus:outline-none focus:border-orange-400"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>

              <Link
                to="/categories"
                className="text-xs font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 whitespace-nowrap"
              >
                All Categories <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <p className="text-gray-600 font-medium">
                No products found in {category.name} yet.
              </p>
              <Link
                to="/products"
                className="btn-primary inline-flex text-sm mt-4"
              >
                Browse All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
