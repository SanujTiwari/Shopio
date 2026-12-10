import { motion } from "framer-motion";
import { HiPlus, HiMinus, HiTrash } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { updateCartItem, removeCartItem } from "../../redux/slices/cartSlice";

const CartItem = ({ item, index }) => {
  const dispatch = useDispatch();

  const handleQuantityChange = (newQty) => {
    if (newQty < 1) return;
    dispatch(updateCartItem({ itemId: item._id, quantity: newQty }));
  };

  const handleRemove = () => {
    dispatch(removeCartItem(item._id));
  };

  if (!item.product) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 30 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="card p-4 flex gap-4"
    >
      <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
        <img
          src={item.product.image}
          alt={item.product.title}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-surface-100 truncate">
          {item.product.title}
        </h3>
        <p className="text-sm text-primary-400 font-medium mt-1">
          ₹{item.product.price?.toLocaleString()}
        </p>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleQuantityChange(item.quantity - 1)}
              className="w-8 h-8 rounded-lg glass flex items-center justify-center text-surface-300 hover:text-white hover:border-primary-500/50 transition-all"
            >
              <HiMinus className="w-4 h-4" />
            </motion.button>
            <span className="w-8 text-center font-semibold text-surface-100">
              {item.quantity}
            </span>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={item.quantity >= (item.product.stock || 99)}
              className="w-8 h-8 rounded-lg glass flex items-center justify-center text-surface-300 hover:text-white hover:border-primary-500/50 transition-all disabled:opacity-30"
            >
              <HiPlus className="w-4 h-4" />
            </motion.button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-bold text-surface-100">
              ₹{(item.product.price * item.quantity).toLocaleString()}
            </span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleRemove}
              className="p-2 rounded-lg text-surface-400 hover:text-accent-pink hover:bg-red-500/10 transition-all"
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
