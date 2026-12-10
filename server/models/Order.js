import { pool } from "../config/db.js";

const formatOrder = (orderRow, itemRows = [], userObj = null) => {
  if (!orderRow) return null;
  return {
    _id: orderRow.id,
    user: userObj || orderRow.user_id,
    items: itemRows.map((item) => ({
      _id: item.id,
      product: item.product_obj || item.product_id,
      title: item.title,
      price: Number(item.price),
      image: item.image,
      quantity: item.quantity,
    })),
    shippingAddress: orderRow.shipping_address,
    totalPrice: Number(orderRow.total_price),
    paymentStatus: orderRow.payment_status,
    orderStatus: orderRow.order_status,
    razorpayOrderId: orderRow.razorpay_order_id,
    razorpayPaymentId: orderRow.razorpay_payment_id,
    razorpaySignature: orderRow.razorpay_signature,
    paidAt: orderRow.paid_at,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
  };
};

const attachItemsToOrders = async (orderRows, { populateProduct = false } = {}) => {
  if (orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);

  const query = populateProduct
    ? `SELECT oi.*, p.title AS p_title, p.image AS p_image, p.price AS p_price
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ANY($1::uuid[])
       ORDER BY oi.id ASC`
    : `SELECT * FROM order_items WHERE order_id = ANY($1::uuid[]) ORDER BY id ASC`;

  const { rows: itemRows } = await pool.query(query, [orderIds]);

  const itemsByOrder = new Map();
  for (const row of itemRows) {
    if (populateProduct && row.product_id) {
      row.product_obj = {
        _id: row.product_id,
        title: row.p_title || row.title,
        image: row.p_image || row.image,
        price: row.p_price !== null ? Number(row.p_price) : Number(row.price),
      };
    }
    const list = itemsByOrder.get(row.order_id) || [];
    list.push(row);
    itemsByOrder.set(row.order_id, list);
  }

  return orderRows.map((orderRow) => {
    const userObj = orderRow.user_name
      ? {
          _id: orderRow.user_id,
          name: orderRow.user_name,
          email: orderRow.user_email,
        }
      : null;
    return formatOrder(orderRow, itemsByOrder.get(orderRow.id) || [], userObj);
  });
};

const Order = {
  async createFromCart({
    userId,
    items,
    shippingAddress,
    totalPrice,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const paymentStatus = razorpayPaymentId ? "paid" : "pending";
      const paidAt = razorpayPaymentId ? new Date() : null;

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (
           user_id, shipping_address, total_price, payment_status,
           razorpay_order_id, razorpay_payment_id, razorpay_signature, paid_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          userId,
          JSON.stringify(shippingAddress),
          totalPrice,
          paymentStatus,
          razorpayOrderId || null,
          razorpayPaymentId || null,
          razorpaySignature || null,
          paidAt,
        ]
      );
      const orderRow = orderRows[0];

      const insertedItems = [];
      for (const item of items) {
        const { rows: itemRows } = await client.query(
          `INSERT INTO order_items (order_id, product_id, title, price, image, quantity)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [orderRow.id, item.product, item.title, item.price, item.image, item.quantity]
        );
        insertedItems.push(itemRows[0]);
      }

      await client.query(
        `DELETE FROM cart_items
         WHERE cart_id IN (SELECT id FROM carts WHERE user_id = $1)`,
        [userId]
      );

      await client.query("COMMIT");
      return formatOrder(orderRow, insertedItems);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  async findByUserId(userId) {
    const { rows } = await pool.query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );
    return attachItemsToOrders(rows, { populateProduct: true });
  },

  async findById(id) {
    const { rows } = await pool.query(
      "SELECT * FROM orders WHERE id = $1 LIMIT 1",
      [id]
    );
    if (rows.length === 0) return null;
    const [order] = await attachItemsToOrders(rows, { populateProduct: true });
    return order;
  },

  async findAll({ page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const countResult = await pool.query("SELECT COUNT(*)::int AS total FROM orders");
    const total = countResult.rows[0].total;

    const { rows } = await pool.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const orders = await attachItemsToOrders(rows, { populateProduct: false });
    return { orders, page, pages: Math.ceil(total / limit), total };
  },

  async updateStatus(id, { orderStatus, paymentStatus }) {
    const { rows: existingRows } = await pool.query(
      "SELECT * FROM orders WHERE id = $1 LIMIT 1",
      [id]
    );
    if (existingRows.length === 0) return null;

    const existing = existingRows[0];
    const nextOrderStatus = orderStatus || existing.order_status;
    const nextPaymentStatus = paymentStatus || existing.payment_status;

    const { rows } = await pool.query(
      `UPDATE orders
       SET order_status = $1, payment_status = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [nextOrderStatus, nextPaymentStatus, id]
    );

    const [order] = await attachItemsToOrders(rows, { populateProduct: false });
    return order;
  },
};

export default Order;
