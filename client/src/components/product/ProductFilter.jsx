import { motion } from "framer-motion";
import { HiXMark, HiAdjustmentsHorizontal } from "react-icons/hi2";
import { CATEGORIES, SORT_OPTIONS } from "../../utils/constants";

const ProductFilter = ({
  filters,
  onFilterChange,
  isOpen,
  onToggle,
}) => {
  const handleCategoryChange = (cat) => {
    onFilterChange({ ...filters, category: filters.category === cat ? "" : cat, page: 1 });
  };

  const handleSortChange = (sort) => {
    onFilterChange({ ...filters, sort, page: 1 });
  };

  const handlePriceChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value, page: 1 });
  };

  const handleClearFilters = () => {
    onFilterChange({ search: "", category: "", sort: "newest", minPrice: "", maxPrice: "", page: 1 });
  };

  const hasActiveFilters = filters.category || filters.minPrice || filters.maxPrice || filters.sort !== "newest";

  return (
    <>
      <button
        onClick={onToggle}
        className="lg:hidden btn-secondary flex items-center gap-2"
      >
        <HiAdjustmentsHorizontal className="w-5 h-5" />
        Filters
        {hasActiveFilters && (
          <span className="w-2 h-2 rounded-full bg-primary-500" />
        )}
      </button>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : "-100%" }}
        className={`fixed lg:relative inset-y-0 left-0 z-50 w-80 lg:w-full lg:translate-x-0 
                    glass lg:bg-transparent lg:border-0 lg:backdrop-blur-0 p-6 overflow-y-auto
                    lg:block transition-transform lg:transition-none`}
      >
        <div className="flex items-center justify-between mb-6 lg:hidden">
          <h3 className="text-lg font-semibold">Filters</h3>
          <button onClick={onToggle} className="p-1 hover:text-primary-400">
            <HiXMark className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8">
          <div>
            <h4 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">
              Category
            </h4>
            <div className="space-y-1.5">
              {CATEGORIES.map((cat) => (
                <motion.button
                  key={cat}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCategoryChange(cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    filters.category === cat
                      ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                      : "text-surface-300 hover:text-surface-100 hover:bg-surface-700/50"
                  }`}
                >
                  {cat}
                </motion.button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">
              Price Range
            </h4>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handlePriceChange("minPrice", e.target.value)}
                className="input-field text-sm py-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handlePriceChange("maxPrice", e.target.value)}
                className="input-field text-sm py-2"
              />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-surface-300 uppercase tracking-wider mb-3">
              Sort By
            </h4>
            <div className="space-y-1.5">
              {SORT_OPTIONS.map((opt) => (
                <motion.button
                  key={opt.value}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSortChange(opt.value)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    filters.sort === opt.value
                      ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                      : "text-surface-300 hover:text-surface-100 hover:bg-surface-700/50"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClearFilters}
              className="w-full btn-secondary text-sm py-2 text-accent-pink"
            >
              Clear All Filters
            </motion.button>
          )}
        </div>
      </motion.aside>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onToggle}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}
    </>
  );
};

export default ProductFilter;
