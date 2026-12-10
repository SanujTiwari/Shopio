import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import {
  removeFromWishlist,
  clearWishlist,
} from "../redux/slices/wishlistSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { useCartAnimation } from "../context/CartAnimationContext";
import toast from "react-hot-toast";

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.wishlist);
  const { user } = useSelector((state) => state.auth);
  const { flyToCart } = useCartAnimation() || {};

  const handleMoveToCart = (e, product) => {
    if (!user) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }
    if (flyToCart) {
      flyToCart(e.currentTarget, product.image);
    }
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
    dispatch(removeFromWishlist(product._id));
    toast.success("Moved to cart!");
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1E2336] flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-[#F97316] fill-[#F97316]" />
            My Wishlist
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {items.length} {items.length === 1 ? "item" : "items"} saved for later
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={() => {
              dispatch(clearWishlist());
              toast.success("Wishlist cleared");
            }}
            className="text-sm font-medium text-red-500 hover:text-red-600 self-start sm:self-auto"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#FFF1E8] text-[#F97316] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-[#1E2336]">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            Tap the heart icon on any product to save your favorites here.
          </p>
          <Link
            to="/products"
            className="btn-primary inline-flex items-center gap-2 text-sm"
          >
            Explore Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {items.map((product) => (
              <motion.div
                key={product._id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
              >
                <Link
                  to={`/products/${product._id}`}
                  className="relative h-48 bg-[#F8F9FB] overflow-hidden block"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#F97316] uppercase">
                      {product.category}
                    </p>
                    <Link
                      to={`/products/${product._id}`}
                      className="font-semibold text-[#1E2336] hover:text-[#F97316] line-clamp-1 block mt-0.5"
                    >
                      {product.title}
                    </Link>
                    <p className="text-lg font-bold text-[#1E2336] mt-1">
                      ₹{product.price.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={(e) => handleMoveToCart(e, product)}
                      disabled={product.stock === 0}
                      className="flex-1 bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold py-2.5 px-3 rounded-full inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        dispatch(removeFromWishlist(product._id));
                        toast.success("Removed from wishlist");
                      }}
                      className="p-2.5 rounded-full bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-500 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
