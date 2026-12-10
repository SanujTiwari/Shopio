import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { HiShoppingCart, HiStar, HiMinus, HiPlus, HiArrowLeft } from "react-icons/hi2";
import { Heart, Check } from "lucide-react";
import { fetchProduct, clearCurrent } from "../redux/slices/productSlice";
import { addToCart } from "../redux/slices/cartSlice";
import { toggleWishlist } from "../redux/slices/wishlistSlice";
import { useCartAnimation } from "../context/CartAnimationContext";
import { ProductDetailSkeleton } from "../components/ui/Skeleton";
import toast from "react-hot-toast";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { current: product, loading } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { flyToCart } = useCartAnimation() || {};
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const isWishlisted = product
    ? wishlistItems.some((item) => item._id === product._id)
    : false;

  useEffect(() => {
    dispatch(fetchProduct(id));
    return () => dispatch(clearCurrent());
  }, [id, dispatch]);

  const handleAddToCart = (e) => {
    if (!user) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }
    if (flyToCart) {
      flyToCart(e.currentTarget, product.image);
    }
    dispatch(addToCart({ productId: product._id, quantity }));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
    toast.success(`${product.title} added to cart!`);
  };

  if (loading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ProductDetailSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-surface-400 hover:text-surface-100 mb-8 transition-colors"
      >
        <HiArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="card overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-[500px] object-cover"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
        >
          <div>
            <span className="badge bg-primary-500/20 text-primary-400 mb-3">{product.category}</span>
            <h1 className="text-3xl md:text-4xl font-bold text-surface-100 mt-2">{product.title}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <HiStar
                  key={i}
                  className={`w-5 h-5 ${i < Math.floor(product.ratings) ? "text-accent-amber" : "text-surface-600"}`}
                />
              ))}
            </div>
            <span className="text-surface-400 text-sm">
              {product.ratings} ({product.numReviews} reviews)
            </span>
          </div>

          <p className="text-surface-300 leading-relaxed">{product.description}</p>

          <div className="text-4xl font-bold gradient-text">
            ₹{product.price.toLocaleString()}
          </div>

          <div className="card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-surface-300">Availability</span>
              <span className={product.stock > 0 ? "text-accent-cyan font-semibold" : "text-accent-pink font-semibold"}>
                {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
              </span>
            </div>

            {product.stock > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-surface-300">Quantity</span>
                  <div className="flex items-center gap-3">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 rounded-xl glass flex items-center justify-center text-surface-300 hover:text-white transition-all"
                    >
                      <HiMinus className="w-4 h-4" />
                    </motion.button>
                    <span className="w-10 text-center text-lg font-semibold text-surface-100">{quantity}</span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="w-10 h-10 rounded-xl glass flex items-center justify-center text-surface-300 hover:text-white transition-all"
                    >
                      <HiPlus className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleAddToCart}
                    className={`flex-1 flex items-center justify-center gap-3 py-4 text-base font-semibold rounded-full text-white shadow-md transition-all duration-300 ${
                      justAdded
                        ? "bg-emerald-500 shadow-emerald-500/25"
                        : "bg-[#F97316] hover:bg-[#EA580C] shadow-orange-500/25"
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {justAdded ? (
                        <motion.span
                          key="added"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="flex items-center gap-2"
                        >
                          <Check className="w-5 h-5" />
                          Added to Cart!
                        </motion.span>
                      ) : (
                        <motion.span
                          key="add"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="flex items-center gap-2"
                        >
                          <HiShoppingCart className="w-5 h-5" />
                          Add to Cart — ₹{(product.price * quantity).toLocaleString()}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      dispatch(toggleWishlist(product));
                      toast.success(
                        isWishlisted ? "Removed from wishlist" : "Saved to wishlist!"
                      );
                    }}
                    title="Save to wishlist"
                    className={`w-14 h-14 rounded-full border flex items-center justify-center transition-colors ${
                      isWishlisted
                        ? "bg-orange-50 border-orange-300 text-[#F97316]"
                        : "bg-white border-gray-200 text-gray-500 hover:border-orange-300 hover:text-[#F97316]"
                    }`}
                  >
                    <Heart
                      className={`w-6 h-6 ${isWishlisted ? "fill-[#F97316]" : ""}`}
                    />
                  </motion.button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetails;
