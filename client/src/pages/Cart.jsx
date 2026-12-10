import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { HiShoppingBag, HiArrowRight, HiTrash } from "react-icons/hi2";
import { fetchCart, clearCart } from "../redux/slices/cartSlice";
import CartItem from "../components/cart/CartItem";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [user, dispatch]);

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <HiShoppingBag className="w-16 h-16 text-surface-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-surface-200 mb-2">Please sign in</h2>
        <p className="text-surface-400 mb-6">Login to view your cart</p>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <HiShoppingBag className="w-20 h-20 text-surface-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-surface-200 mb-2">Your cart is empty</h2>
          <p className="text-surface-400 mb-6">Add some items to get started</p>
          <Link to="/products" className="btn-primary inline-flex items-center gap-2">
            Continue Shopping <HiArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title">
          Shopping Cart
        </motion.h1>
        <button
          onClick={() => dispatch(clearCart())}
          className="text-sm text-surface-400 hover:text-accent-pink flex items-center gap-1 transition-colors"
        >
          <HiTrash className="w-4 h-4" /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item, idx) => (
              <CartItem key={item._id} item={item} index={idx} />
            ))}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 sticky top-28 space-y-4"
          >
            <h3 className="text-lg font-bold text-surface-100">Order Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-surface-300">
                <span>Subtotal ({items.length} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-surface-300">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-accent-cyan" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-surface-500">
                  Free shipping on orders over ₹999
                </p>
              )}
              <div className="border-t border-surface-700/50 pt-3 flex justify-between text-lg font-bold text-surface-100">
                <span>Total</span>
                <span className="gradient-text">₹{total.toLocaleString()}</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/checkout")}
              className="btn-primary w-full flex items-center justify-center gap-2 py-4"
            >
              Proceed to Checkout <HiArrowRight className="w-5 h-5" />
            </motion.button>

            <Link
              to="/products"
              className="block text-center text-sm text-surface-400 hover:text-primary-400 transition-colors"
            >
              Continue Shopping
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
