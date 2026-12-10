import { pool } from "../config/db.js";
import Order from "../models/Order.js";

export const getAdminStats = async (req, res, next) => {
  try {
    const [
      revenueRes,
      ordersCountRes,
      customersCountRes,
      productsCountRes,
      statusBreakdownRes,
      lowStockRes,
      outOfStockRes,
      revenueByCategoryRes,
      recentOrdersData,
    ] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(total_price), 0)::numeric(12,2) AS total_revenue
         FROM orders
         WHERE order_status != 'cancelled'`
      ),
      pool.query("SELECT COUNT(*)::int AS total_orders FROM orders"),
      pool.query("SELECT COUNT(*)::int AS total_customers FROM users WHERE role = 'user'"),
      pool.query("SELECT COUNT(*)::int AS total_products FROM products"),
      pool.query(
        `SELECT order_status, COUNT(*)::int AS count
         FROM orders
         GROUP BY order_status`
      ),
      pool.query(
        `SELECT id AS _id, title, category, stock, price, image
         FROM products
         WHERE stock <= 10
         ORDER BY stock ASC
         LIMIT 10`
      ),
      pool.query("SELECT COUNT(*)::int AS out_of_stock FROM products WHERE stock = 0"),
      pool.query(
        `SELECT COALESCE(p.category, 'Other') AS category,
                COALESCE(SUM(oi.price * oi.quantity), 0)::numeric(12,2) AS revenue
         FROM order_items oi
         LEFT JOIN products p ON p.id = oi.product_id
         JOIN orders o ON o.id = oi.order_id
         WHERE o.order_status != 'cancelled'
         GROUP BY COALESCE(p.category, 'Other')
         ORDER BY revenue DESC`
      ),
      Order.findAll({ page: 1, limit: 6 }),
    ]);

    const statusMap = {};
    for (const row of statusBreakdownRes.rows) {
      statusMap[row.order_status] = row.count;
    }

    res.json({
      totalRevenue: Number(revenueRes.rows[0].total_revenue),
      totalOrders: ordersCountRes.rows[0].total_orders,
      totalCustomers: customersCountRes.rows[0].total_customers,
      totalProducts: productsCountRes.rows[0].total_products,
      pendingOrders: (statusMap.pending || 0) + (statusMap.processing || 0) + (statusMap.confirmed || 0),
      deliveredOrders: statusMap.delivered || 0,
      outOfStockCount: outOfStockRes.rows[0].out_of_stock,
      lowStockProducts: lowStockRes.rows.map((r) => ({
        ...r,
        price: Number(r.price),
      })),
      statusBreakdown: statusMap,
      revenueByCategory: revenueByCategoryRes.rows.map((r) => ({
        category: r.category,
        revenue: Number(r.revenue),
      })),
      recentOrders: recentOrdersData.orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";
    const params = [];
    let whereClause = "WHERE u.role = 'user'";

    if (search) {
      params.push(`%${search}%`);
      whereClause += ` AND (u.name ILIKE $1 OR u.email ILIKE $1)`;
    }

    const { rows } = await pool.query(
      `SELECT u.id AS _id, u.name, u.email, u.phone, u.address, u.is_active AS "isActive", u.created_at AS "createdAt",
              COUNT(o.id)::int AS "orderCount",
              COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total_price ELSE 0 END), 0)::numeric(12,2) AS "totalSpent"
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       ${whereClause}
       GROUP BY u.id
       ORDER BY u.created_at DESC`,
      params
    );

    res.json(
      rows.map((r) => ({
        ...r,
        totalSpent: Number(r.totalSpent),
      }))
    );
  } catch (error) {
    next(error);
  }
};

export const getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await Order.findByUserId(req.params.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

export const toggleCustomerStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const { rows } = await pool.query(
      `UPDATE users
       SET is_active = $1, updated_at = NOW()
       WHERE id = $2 AND role = 'user'
       RETURNING id AS _id, name, email, is_active AS "isActive"`,
      [Boolean(isActive), req.params.id]
    );
    if (rows.length === 0) {
      res.status(404);
      throw new Error("Customer not found");
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const updateProductStock = async (req, res, next) => {
  try {
    const stock = parseInt(req.body.stock, 10);
    if (!Number.isFinite(stock) || stock < 0) {
      res.status(400);
      throw new Error("Stock must be a non-negative integer");
    }

    const { rows } = await pool.query(
      `UPDATE products SET stock = $1, updated_at = NOW() WHERE id = $2 RETURNING id AS _id, title, stock`,
      [stock, req.params.id]
    );
    if (rows.length === 0) {
      res.status(404);
      throw new Error("Product not found");
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const getAdminCategories = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT c.id AS _id, c.name, c.description, c.created_at AS "createdAt",
              COUNT(p.id)::int AS "productCount"
       FROM categories c
       LEFT JOIN products p ON p.category = c.name
       GROUP BY c.id
       ORDER BY c.name ASC`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description = "" } = req.body;
    if (!name?.trim()) {
      res.status(400);
      throw new Error("Category name is required");
    }

    const { rows } = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1, $2)
       RETURNING id AS _id, name, description, created_at AS "createdAt"`,
      [name.trim(), description.trim()]
    );
    res.status(201).json({ ...rows[0], productCount: 0 });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const { rows: existing } = await pool.query(
      "SELECT * FROM categories WHERE id = $1 LIMIT 1",
      [req.params.id]
    );
    if (existing.length === 0) {
      res.status(404);
      throw new Error("Category not found");
    }

    const oldName = existing[0].name;
    const nextName = name?.trim() || oldName;
    const nextDesc = description !== undefined ? description.trim() : existing[0].description;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        `UPDATE categories SET name = $1, description = $2 WHERE id = $3
         RETURNING id AS _id, name, description, created_at AS "createdAt"`,
        [nextName, nextDesc, req.params.id]
      );
      if (nextName !== oldName) {
        await client.query("UPDATE products SET category = $1 WHERE category = $2", [
          nextName,
          oldName,
        ]);
      }
      await client.query("COMMIT");
      res.json(rows[0]);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { rows: existing } = await pool.query(
      "SELECT name FROM categories WHERE id = $1 LIMIT 1",
      [req.params.id]
    );
    if (existing.length === 0) {
      res.status(404);
      throw new Error("Category not found");
    }

    const { rows: inUse } = await pool.query(
      "SELECT COUNT(*)::int AS count FROM products WHERE category = $1",
      [existing[0].name]
    );
    if (inUse[0].count > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete "${existing[0].name}" because ${inUse[0].count} product(s) are assigned to it.`
      );
    }

    await pool.query("DELETE FROM categories WHERE id = $1", [req.params.id]);
    res.json({ message: "Category deleted" });
  } catch (error) {
    next(error);
  }
};
