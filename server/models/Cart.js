import { pool } from "../config/db.js";

const ensureCartRow = async (userId) => {
  const { rows } = await pool.query(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
     RETURNING *`,
    [userId]
  );
  return rows[0];
};

const getPopulatedCartByCartRow = async (cartRow) => {
  const { rows: itemRows } = await pool.query(
    `SELECT ci.id AS item_id, ci.quantity,
            p.id AS product_id, p.title, p.price, p.discount_price, p.image, p.stock
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = $1
     ORDER BY ci.id ASC`,
    [cartRow.id]
  );

  return {
    _id: cartRow.id,
    user: cartRow.user_id,
    items: itemRows.map((row) => ({
      _id: row.item_id,
      quantity: row.quantity,
      product: {
        _id: row.product_id,
        title: row.title,
        price: Number(row.price),
        discountPrice: row.discount_price !== null ? Number(row.discount_price) : null,
        image: row.image,
        stock: row.stock,
      },
    })),
    createdAt: cartRow.created_at,
    updatedAt: cartRow.updated_at,
  };
};

const Cart = {
  async findOrCreateByUserId(userId) {
    const cartRow = await ensureCartRow(userId);
    return getPopulatedCartByCartRow(cartRow);
  },

  async addItem(userId, productId, quantity = 1) {
    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) {
      const err = new Error("Quantity must be at least 1");
      err.statusCode = 400;
      throw err;
    }

    const { rows: prodRows } = await pool.query(
      "SELECT id, stock, title FROM products WHERE id = $1 LIMIT 1",
      [productId]
    );
    if (prodRows.length === 0) {
      const err = new Error("Product not found");
      err.statusCode = 404;
      throw err;
    }
    const product = prodRows[0];
    if (product.stock <= 0) {
      const err = new Error(`${product.title} is out of stock`);
      err.statusCode = 400;
      throw err;
    }

    const cartRow = await ensureCartRow(userId);
    const { rows: existingRows } = await pool.query(
      "SELECT quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2",
      [cartRow.id, productId]
    );
    const existingQty = existingRows.length > 0 ? existingRows[0].quantity : 0;
    const nextQty = existingQty + qty;

    if (nextQty > product.stock) {
      const err = new Error(`Only ${product.stock} units of ${product.title} available in stock`);
      err.statusCode = 400;
      throw err;
    }

    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [cartRow.id, productId, qty]
    );
    await pool.query("UPDATE carts SET updated_at = NOW() WHERE id = $1", [cartRow.id]);
    return getPopulatedCartByCartRow(cartRow);
  },

  async updateItemQuantity(userId, itemId, quantity) {
    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) {
      return { status: "invalid_quantity", message: "Quantity must be at least 1" };
    }

    const { rows: cartRows } = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    if (cartRows.length === 0) return { status: "cart_not_found" };

    const cartRow = cartRows[0];
    const { rows: itemRows } = await pool.query(
      `SELECT ci.id, p.stock, p.title
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.id = $1 AND ci.cart_id = $2`,
      [itemId, cartRow.id]
    );
    if (itemRows.length === 0) return { status: "item_not_found" };

    const { stock, title } = itemRows[0];
    if (qty > stock) {
      return {
        status: "insufficient_stock",
        message: `Only ${stock} units of ${title} available in stock`,
      };
    }

    await pool.query(
      "UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3",
      [qty, itemId, cartRow.id]
    );

    await pool.query("UPDATE carts SET updated_at = NOW() WHERE id = $1", [cartRow.id]);
    return { status: "ok", cart: await getPopulatedCartByCartRow(cartRow) };
  },

  async removeItem(userId, itemId) {
    const { rows: cartRows } = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    if (cartRows.length === 0) return null;

    const cartRow = cartRows[0];
    await pool.query(
      "DELETE FROM cart_items WHERE id = $1 AND cart_id = $2",
      [itemId, cartRow.id]
    );
    await pool.query("UPDATE carts SET updated_at = NOW() WHERE id = $1", [cartRow.id]);
    return getPopulatedCartByCartRow(cartRow);
  },

  async clearByUserId(userId) {
    const { rows: cartRows } = await pool.query(
      "SELECT id FROM carts WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    if (cartRows.length > 0) {
      await pool.query("DELETE FROM cart_items WHERE cart_id = $1", [cartRows[0].id]);
    }
  },
};

export default Cart;
