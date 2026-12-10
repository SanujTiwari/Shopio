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
    subtotal: Number(orderRow.subtotal || orderRow.total_price),
    shippingPrice: Number(orderRow.shipping_price || 0),
    discountPrice: Number(orderRow.discount_price || 0),
    totalPrice: Number(orderRow.total_price),
    paymentMethod: orderRow.payment_method || "cod",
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
          phone: orderRow.user_phone || "",
        }
      : null;
    return formatOrder(orderRow, itemsByOrder.get(orderRow.id) || [], userObj);
  });
};

const Order = {
  async createFromCart({
    userId,
    shippingAddress,
    paymentMethod = "cod",
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    isVerifiedOnlinePayment = false,
  }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Fetch user's cart items with row-level lock on products to prevent overselling
      const { rows: cartRows } = await client.query(
        "SELECT id FROM carts WHERE user_id = $1 LIMIT 1",
        [userId]
      );
      if (cartRows.length === 0) {
        const err = new Error("Cart is empty");
        err.statusCode = 400;
        throw err;
      }

      const { rows: cartItems } = await client.query(
        `SELECT ci.quantity, p.id AS product_id, p.title, p.price, p.discount_price, p.image, p.stock
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.cart_id = $1
         FOR UPDATE OF p`,
        [cartRows[0].id]
      );

      if (cartItems.length === 0) {
        const err = new Error("Cart is empty");
        err.statusCode = 400;
        throw err;
      }

      // Server-side stock validation & price calculation
      let subtotal = 0;
      let discountTotal = 0;
      const verifiedItems = [];

      for (const item of cartItems) {
        if (item.stock < item.quantity) {
          const err = new Error(
            `Insufficient stock for ${item.title} (${item.stock} available)`
          );
          err.statusCode = 400;
          throw err;
        }
        const unitPrice = Number(item.price);
        const effectivePrice =
          item.discount_price !== null && Number(item.discount_price) > 0 && Number(item.discount_price) < unitPrice
            ? Number(item.discount_price)
            : unitPrice;

        subtotal += effectivePrice * item.quantity;
        discountTotal += (unitPrice - effectivePrice) * item.quantity;

        verifiedItems.push({
          product: item.product_id,
          title: item.title,
          price: effectivePrice,
          image: item.image,
          quantity: item.quantity,
        });
      }

      const shippingPrice = subtotal > 999 ? 0 : 99;
      const totalPrice = subtotal + shippingPrice;

      const paymentStatus = isVerifiedOnlinePayment ? "paid" : "pending";
      const orderStatus = isVerifiedOnlinePayment ? "confirmed" : "pending";
      const paidAt = isVerifiedOnlinePayment ? new Date() : null;

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (
           user_id, shipping_address, subtotal, shipping_price, discount_price, total_price,
           payment_method, payment_status, order_status,
           razorpay_order_id, razorpay_payment_id, razorpay_signature, paid_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING *`,
        [
          userId,
          JSON.stringify(shippingAddress),
          subtotal,
          shippingPrice,
          discountTotal,
          totalPrice,
          paymentMethod,
          paymentStatus,
          orderStatus,
          razorpayOrderId || null,
          razorpayPaymentId || null,
          razorpaySignature || null,
          paidAt,
        ]
      );
      const orderRow = orderRows[0];

      const insertedItems = [];
      for (const item of verifiedItems) {
        const { rows: itemRows } = await client.query(
          `INSERT INTO order_items (order_id, product_id, title, price, image, quantity)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [orderRow.id, item.product, item.title, item.price, item.image, item.quantity]
        );
        insertedItems.push(itemRows[0]);

        await client.query(
          "UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2",
          [item.quantity, item.product]
        );
      }

      await client.query("DELETE FROM cart_items WHERE cart_id = $1", [cartRows[0].id]);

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

  async findAll({ page = 1, limit = 20, status = "", search = "" } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`o.order_status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(u.name ILIKE $${idx} OR u.email ILIKE $${idx} OR o.id::text ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM orders o JOIN users u ON u.id = o.user_id ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const listParams = [...params, limit, offset];
    const { rows } = await pool.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email, u.phone AS user_phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    const orders = await attachItemsToOrders(rows, { populateProduct: false });
    return { orders, page, pages: Math.ceil(total / limit) || 1, total };
  },

  async updateStatus(id, { orderStatus, paymentStatus }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const { rows: existingRows } = await client.query(
        "SELECT * FROM orders WHERE id = $1 FOR UPDATE",
        [id]
      );
      if (existingRows.length === 0) {
        await client.query("ROLLBACK");
        return null;
      }

      const existing = existingRows[0];
      const nextOrderStatus = orderStatus || existing.order_status;
      const nextPaymentStatus = paymentStatus || existing.payment_status;

      // Restore stock if transitioning into cancelled
      if (nextOrderStatus === "cancelled" && existing.order_status !== "cancelled") {
        const { rows: orderItems } = await client.query(
          "SELECT product_id, quantity FROM order_items WHERE order_id = $1",
          [id]
        );
        for (const item of orderItems) {
          if (item.product_id) {
            await client.query(
              "UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2",
              [item.quantity, item.product_id]
            );
          }
        }
      }

      const { rows } = await client.query(
        `UPDATE orders
         SET order_status = $1, payment_status = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [nextOrderStatus, nextPaymentStatus, id]
      );

      await client.query("COMMIT");
      const [order] = await attachItemsToOrders(rows, { populateProduct: false });
      return order;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};

export default Order;
