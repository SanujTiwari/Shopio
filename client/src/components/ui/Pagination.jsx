import { motion } from "framer-motion";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

const Pagination = ({ page, pages, onPageChange }) => {
  if (pages <= 1) return null;

  const getPageNumbers = () => {
    const range = [];
    const delta = 2;
    const start = Math.max(2, page - delta);
    const end = Math.min(pages - 1, page + delta);

    range.push(1);
    if (start > 2) range.push("...");
    for (let i = start; i <= end; i++) range.push(i);
    if (end < pages - 1) range.push("...");
    if (pages > 1) range.push(pages);

    return range;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="p-2 rounded-xl glass text-surface-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <HiChevronLeft className="w-5 h-5" />
      </motion.button>

      {getPageNumbers().map((num, idx) =>
        num === "..." ? (
          <span key={`dots-${idx}`} className="px-2 text-surface-500">...</span>
        ) : (
          <motion.button
            key={num}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onPageChange(num)}
            className={`w-10 h-10 rounded-xl font-medium transition-all ${
              page === num
                ? "bg-primary-600 text-white shadow-lg shadow-primary-600/30"
                : "glass text-surface-300 hover:text-white"
            }`}
          >
            {num}
          </motion.button>
        )
      )}

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="p-2 rounded-xl glass text-surface-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <HiChevronRight className="w-5 h-5" />
      </motion.button>
    </div>
  );
};

export default Pagination;
