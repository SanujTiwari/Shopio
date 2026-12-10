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
            p.id AS product_id, p.title, p.price, p.image, p.stock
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
    const cartRow = await ensureCartRow(userId);
    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [cartRow.id, productId, quantity]
    );
    await pool.query("UPDATE carts SET updated_at = NOW() WHERE id = $1", [cartRow.id]);
    return getPopulatedCartByCartRow(cartRow);
  },

  async updateItemQuantity(userId, itemId, quantity) {
    const { rows: cartRows } = await pool.query(
      "SELECT * FROM carts WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    if (cartRows.length === 0) return { status: "cart_not_found" };

    const cartRow = cartRows[0];
    const { rowCount } = await pool.query(
      "UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3",
      [quantity, itemId, cartRow.id]
    );
    if (rowCount === 0) return { status: "item_not_found" };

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
