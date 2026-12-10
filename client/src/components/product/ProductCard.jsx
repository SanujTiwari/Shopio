import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingCart, Star, Heart, Check } from "lucide-react";
import { addToCart } from "../../redux/slices/cartSlice";
import { toggleWishlist } from "../../redux/slices/wishlistSlice";
import { useCartAnimation } from "../../context/CartAnimationContext";
import toast from "react-hot-toast";

const ProductCard = ({ product, index = 0 }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { flyToCart } = useCartAnimation() || {};
  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = wishlistItems.some((item) => item._id === product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    if (flyToCart) {
      flyToCart(e.currentTarget, product.image);
    }
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
    toast.success("Added to cart!");
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));
    toast.success(isWishlisted ? "Removed from wishlist" : "Saved to wishlist!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/products/${product._id}`}>
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-orange-200 group cursor-pointer h-full transition-all duration-300"
        >
          <div className="relative overflow-hidden h-52 bg-[#F8F9FB]">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <motion.button
              whileTap={{ scale: 0.82 }}
              onClick={handleToggleWishlist}
              title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
              className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-gray-600 hover:text-[#F97316] transition-colors"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isWishlisted ? "fill-[#F97316] text-[#F97316]" : ""
                }`}
              />
            </motion.button>

            {product.stock === 0 && (
              <div className="absolute top-3 right-3 badge bg-red-500 text-white">
                Out of Stock
              </div>
            )}

            {product.stock > 0 && product.featured && (
              <div className="absolute top-3 right-3 badge bg-[#F97316] text-white">
                Featured
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.88 }}
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              title="Add to cart"
              className={`absolute bottom-3 right-3 p-2.5 rounded-full text-white shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                justAdded
                  ? "bg-emerald-500 shadow-emerald-500/30 opacity-100 translate-y-0"
                  : "bg-[#F97316] hover:bg-[#EA580C] shadow-orange-500/30 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
              }`}
            >
              <AnimatePresence mode="wait">
                {justAdded ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0.5, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0.5 }}
                    className="block"
                  >
                    <Check className="w-4 h-4" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="cart"
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    className="block"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          <div className="p-4 space-y-1.5">
            <p className="text-[11px] font-semibold text-[#F97316] uppercase tracking-wider">
              {product.category}
            </p>
            <h3 className="font-semibold text-[#1E2336] line-clamp-1 group-hover:text-[#F97316] transition-colors">
              {product.title}
            </h3>
            <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#1E2336]">
                  ₹{(product.discountPrice && product.discountPrice < product.price
                    ? product.discountPrice
                    : product.price
                  ).toLocaleString()}
                </span>
                {product.discountPrice && product.discountPrice < product.price && (
                  <span className="text-xs text-gray-400 line-through">
                    ₹{product.price.toLocaleString()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-xs font-semibold text-gray-600">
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
