import Cart from "../models/Cart.js";

export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOrCreateByUserId(req.user._id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const cart = await Cart.addItem(req.user._id, productId, quantity);
    res.json(cart);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    const result = await Cart.updateItemQuantity(req.user._id, itemId, quantity);

    if (result.status === "invalid_quantity" || result.status === "insufficient_stock") {
      res.status(400);
      throw new Error(result.message);
    }

    if (result.status === "cart_not_found") {
      res.status(404);
      throw new Error("Cart not found");
    }

    if (result.status === "item_not_found") {
      res.status(404);
      throw new Error("Item not found in cart");
    }

    res.json(result.cart);
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const updatedCart = await Cart.removeItem(req.user._id, itemId);

    if (!updatedCart) {
      res.status(404);
      throw new Error("Cart not found");
    }

    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    await Cart.clearByUserId(req.user._id);
    res.json({ message: "Cart cleared" });
  } catch (error) {
    next(error);
  }
};
