import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { fetchCategories } from "../redux/slices/productSlice";
import { ALL_CATEGORIES } from "../utils/categoriesData";

const Categories = () => {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block bg-[#FFE2D1] text-[#F97316] text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
            Browse Shopio
          </span>
          <h1 className="text-3xl font-bold text-[#1E2336]">All Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Explore {ALL_CATEGORIES.length} dedicated category pages across{" "}
            {categories.length || 6} core departments
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#F97316] hover:text-[#EA580C]"
        >
          View all products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {ALL_CATEGORIES.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
            >
              <Link
                to={`/category/${cat.slug}`}
                className={`bg-gradient-to-br ${cat.gradient} rounded-[22px] p-5 border border-gray-100/80 flex flex-col justify-between h-full hover:shadow-lg transition-all group relative overflow-hidden`}
              >
                {cat.badge && (
                  <span
                    className={`absolute top-4 right-4 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${cat.badgeClass}`}
                  >
                    {cat.badge}
                  </span>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#F97316]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#1E2336] group-hover:text-[#F97316] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-gray-500">{cat.tagline}</p>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <p className="text-xs text-gray-600 leading-relaxed flex-1 line-clamp-3">
                    {cat.description}
                  </p>
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-20 h-20 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform shrink-0"
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Categories;
