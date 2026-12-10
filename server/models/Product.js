import { pool } from "../config/db.js";

const formatProduct = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    discountPrice: row.discount_price !== null && row.discount_price !== undefined ? Number(row.discount_price) : null,
    category: row.category,
    image: row.image,
    stock: row.stock,
    ratings: Number(row.ratings),
    numReviews: row.num_reviews,
    featured: row.featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const SORT_MAP = {
  price_asc: "price ASC",
  price_desc: "price DESC",
  newest: "created_at DESC",
  rating: "ratings DESC",
};

const Product = {
  async findAll({ category, minPrice, maxPrice, search, sort, page = 1, limit = 12 } = {}) {
    const conditions = [];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (minPrice !== undefined && minPrice !== "") {
      params.push(parseFloat(minPrice));
      conditions.push(`price >= $${params.length}`);
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      params.push(parseFloat(maxPrice));
      conditions.push(`price <= $${params.length}`);
    }

    if (search) {
      params.push(search);
      const tsIdx = params.length;
      params.push(`%${search}%`);
      const likeIdx = params.length;
      conditions.push(
        `(to_tsvector('english', title || ' ' || description) @@ plainto_tsquery('english', $${tsIdx}) OR title ILIKE $${likeIdx} OR description ILIKE $${likeIdx})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = SORT_MAP[sort] || "created_at DESC";
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM products ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const listParams = [...params, limit, offset];
    const { rows } = await pool.query(
      `SELECT * FROM products ${whereClause} ORDER BY ${orderBy} LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
      listParams
    );

    return {
      products: rows.map(formatProduct),
      page,
      pages: Math.ceil(total / limit) || 1,
      total,
    };
  },

  async findById(id) {
    const { rows } = await pool.query(
      "SELECT * FROM products WHERE id = $1 LIMIT 1",
      [id]
    );
    return formatProduct(rows[0]);
  },

  async findRelated(category, excludeId, limit = 4) {
    const { rows } = await pool.query(
      "SELECT * FROM products WHERE category = $1 AND id != $2 ORDER BY ratings DESC, created_at DESC LIMIT $3",
      [category, excludeId, limit]
    );
    return rows.map(formatProduct);
  },

  async findFeatured(limit = 8) {
    const { rows } = await pool.query(
      "SELECT * FROM products WHERE featured = TRUE ORDER BY created_at DESC LIMIT $1",
      [limit]
    );
    return rows.map(formatProduct);
  },

  async getCategories() {
    const { rows } = await pool.query(
      "SELECT name FROM categories ORDER BY name ASC"
    );
    if (rows.length > 0) return rows.map((r) => r.name);
    const { rows: prodCats } = await pool.query(
      "SELECT DISTINCT category FROM products ORDER BY category ASC"
    );
    return prodCats.map((r) => r.category);
  },

  async create(data) {
    const {
      title,
      description,
      price,
      discountPrice = null,
      category,
      image,
      stock = 0,
      ratings = 0,
      numReviews = 0,
      featured = false,
    } = data;

    const { rows } = await pool.query(
      `INSERT INTO products (title, description, price, discount_price, category, image, stock, ratings, num_reviews, featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        title.trim(),
        description,
        price,
        discountPrice || null,
        category,
        image,
        stock,
        ratings,
        numReviews,
        Boolean(featured),
      ]
    );
    return formatProduct(rows[0]);
  },

  async updateById(id, data) {
    const existing = await this.findById(id);
    if (!existing) return null;

    const fields = {
      title: data.title !== undefined ? data.title.trim() : existing.title,
      description: data.description !== undefined ? data.description : existing.description,
      price: data.price !== undefined ? data.price : existing.price,
      discountPrice: data.discountPrice !== undefined ? (data.discountPrice || null) : existing.discountPrice,
      category: data.category !== undefined ? data.category : existing.category,
      image: data.image !== undefined ? data.image : existing.image,
      stock: data.stock !== undefined ? data.stock : existing.stock,
      ratings: data.ratings !== undefined ? data.ratings : existing.ratings,
      numReviews: data.numReviews !== undefined ? data.numReviews : existing.numReviews,
      featured: data.featured !== undefined ? Boolean(data.featured) : existing.featured,
    };

    const { rows } = await pool.query(
      `UPDATE products
       SET title = $1, description = $2, price = $3, discount_price = $4, category = $5, image = $6,
           stock = $7, ratings = $8, num_reviews = $9, featured = $10, updated_at = NOW()
       WHERE id = $11
       RETURNING *`,
      [
        fields.title,
        fields.description,
        fields.price,
        fields.discountPrice,
        fields.category,
        fields.image,
        fields.stock,
        fields.ratings,
        fields.numReviews,
        fields.featured,
        id,
      ]
    );
    return formatProduct(rows[0]);
  },

  async getReviews(productId) {
    const { rows } = await pool.query(
      "SELECT * FROM reviews WHERE product_id = $1 ORDER BY created_at DESC",
      [productId]
    );
    return rows.map((r) => ({
      _id: r.id,
      user: r.user_id,
      userName: r.user_name,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.created_at,
    }));
  },

  async addReview(productId, { userId, userName, rating, comment }) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO reviews (product_id, user_id, user_name, rating, comment)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (product_id, user_id)
         DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment, user_name = EXCLUDED.user_name, created_at = NOW()`,
        [productId, userId, userName, rating, comment]
      );

      const { rows: stats } = await client.query(
        `SELECT COUNT(*)::int AS count, COALESCE(AVG(rating), 0)::numeric(3,2) AS avg
         FROM reviews WHERE product_id = $1`,
        [productId]
      );

      await client.query(
        `UPDATE products SET ratings = $1, num_reviews = $2, updated_at = NOW() WHERE id = $3`,
        [stats[0].avg, stats[0].count, productId]
      );

      await client.query("COMMIT");
      return this.getReviews(productId);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async deleteById(id) {
    const { rows } = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [id]
    );
    return rows.length > 0;
  },

  async deleteAll() {
    await pool.query("DELETE FROM products");
  },
};

export default Product;
