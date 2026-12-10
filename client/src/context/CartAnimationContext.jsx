import { createContext, useContext, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

const CartAnimationContext = createContext(null);

export const CartAnimationProvider = ({ children }) => {
  const cartIconRef = useRef(null);
  const [flyingItems, setFlyingItems] = useState([]);
  const [cartBump, setCartBump] = useState(false);

  const flyToCart = useCallback((sourceEl, image) => {
    const targetEl = cartIconRef.current;
    if (!sourceEl || !targetEl) return;

    const startRect = sourceEl.getBoundingClientRect();
    const endRect = targetEl.getBoundingClientRect();

    const id = `${Date.now()}_${Math.random()}`;
    const startX = startRect.left + startRect.width / 2 - 22;
    const startY = startRect.top + startRect.height / 2 - 22;
    const endX = endRect.left + endRect.width / 2 - 22;
    const endY = endRect.top + endRect.height / 2 - 22;

    setFlyingItems((prev) => [
      ...prev,
      { id, image, startX, startY, endX, endY },
    ]);

    setTimeout(() => {
      setCartBump(true);
      setTimeout(() => setCartBump(false), 380);
    }, 520);

    setTimeout(() => {
      setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    }, 700);
  }, []);

  return (
    <CartAnimationContext.Provider value={{ cartIconRef, flyToCart, cartBump }}>
      {children}

      {/* Flying Product Thumbnail Portal */}
      <div className="fixed inset-0 pointer-events-none z-[100]">
        <AnimatePresence>
          {flyingItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX,
                y: item.startY,
                scale: 1,
                opacity: 1,
              }}
              animate={{
                x: [item.startX, (item.startX + item.endX) / 2, item.endX],
                y: [item.startY, Math.min(item.startY, item.endY) - 60, item.endY],
                scale: [1, 1.15, 0.35],
                opacity: [1, 1, 0.2],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.62,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed top-0 left-0 w-11 h-11 rounded-full overflow-hidden border-2 border-[#F97316] shadow-lg shadow-orange-500/40 bg-white"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#F97316]" />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </CartAnimationContext.Provider>
  );
};

export const useCartAnimation = () => useContext(CartAnimationContext);
