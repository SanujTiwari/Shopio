import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { HiShoppingCart, HiStar } from "react-icons/hi2";
import { addToCart } from "../../redux/slices/cartSlice";
import toast from "react-hot-toast";

const ProductCard = ({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
    toast.success("Added to cart!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
    >
      <Link to={`/products/${product._id}`}>
        <motion.div
          whileHover={{ y: -8 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="card card-hover group cursor-pointer h-full"
        >
          <div className="relative overflow-hidden h-52">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-900/80 via-transparent to-transparent" />

            {product.stock === 0 && (
              <div className="absolute top-3 left-3 badge bg-red-500/90 text-white">
                Out of Stock
              </div>
            )}

            {product.featured && (
              <div className="absolute top-3 right-3 badge bg-accent-amber/90 text-surface-900">
                Featured
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="absolute bottom-3 right-3 p-2.5 rounded-xl bg-primary-600/90 backdrop-blur-sm text-white 
                         opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0
                         disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-500"
            >
              <HiShoppingCart className="w-5 h-5" />
            </motion.button>
          </div>

          <div className="p-4 space-y-2">
            <p className="text-xs font-medium text-primary-400 uppercase tracking-wider">
              {product.category}
            </p>
            <h3 className="font-semibold text-surface-100 line-clamp-1 group-hover:text-primary-300 transition-colors">
              {product.title}
            </h3>
            <p className="text-sm text-surface-400 line-clamp-2">
              {product.description}
            </p>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xl font-bold gradient-text">
                ₹{product.price.toLocaleString()}
              </span>
              <div className="flex items-center gap-1 text-accent-amber">
                <HiStar className="w-4 h-4" />
                <span className="text-sm font-medium text-surface-300">
                  {product.ratings}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
