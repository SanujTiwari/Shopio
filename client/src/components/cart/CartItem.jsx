import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { HiPlus, HiMinus, HiTrash } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { updateCartItem, removeCartItem } from "../../redux/slices/cartSlice";
import toast from "react-hot-toast";

const CartItem = ({ item, index }) => {
  const dispatch = useDispatch();

  if (!item.product) return null;

  const maxStock = item.product.stock || 0;
  const effectivePrice =
    item.product.discountPrice && item.product.discountPrice < item.product.price
      ? item.product.discountPrice
      : item.product.price;

  const handleQuantityChange = async (newQty) => {
    const qty = parseInt(newQty, 10);
    if (!Number.isFinite(qty) || qty < 1) return;
    if (qty > maxStock) {
      toast.error(`Only ${maxStock} available in stock`);
      return;
    }
    try {
      await dispatch(updateCartItem({ itemId: item._id, quantity: qty })).unwrap();
    } catch (err) {
      toast.error(err || "Could not update quantity");
    }
  };

  const handleRemove = async () => {
    try {
      await dispatch(removeCartItem(item._id)).unwrap();
      toast.success("Item removed from cart");
    } catch (err) {
      toast.error(err || "Could not remove item");
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      className="card p-4 flex gap-4 items-center"
    >
      <Link
        to={`/products/${item.product._id}`}
        className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-[#F8F9FB]"
      >
        <img
          src={item.product.image}
          alt={item.product.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform"
        />
      </Link>

      <div className="flex-1 min-w-0">
        <Link
          to={`/products/${item.product._id}`}
          className="font-semibold text-[#1E2336] hover:text-[#F97316] truncate block transition-colors"
        >
          {item.product.title}
        </Link>

        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm text-[#F97316] font-bold">
            ₹{effectivePrice.toLocaleString()}
          </span>
          {item.product.discountPrice &&
            item.product.discountPrice < item.product.price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{item.product.price.toLocaleString()}
              </span>
            )}
          <span className="text-xs text-gray-400">
            ({maxStock} in stock)
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 disabled:opacity-40 transition-colors"
            >
              <HiMinus className="w-4 h-4" />
            </motion.button>

            <input
              type="number"
              min={1}
              max={maxStock}
              value={item.quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="w-12 text-center font-semibold text-sm text-[#1E2336] bg-[#F8F9FB] border border-gray-200 rounded-lg py-1 focus:outline-none focus:border-orange-400"
            />

            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={item.quantity >= maxStock}
              className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 disabled:opacity-40 transition-colors"
            >
              <HiPlus className="w-4 h-4" />
            </motion.button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-bold text-[#1E2336]">
              ₹{(effectivePrice * item.quantity).toLocaleString()}
            </span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRemove}
              title="Remove item"
              className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <HiTrash className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;
