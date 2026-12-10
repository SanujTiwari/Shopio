import bcrypt from "bcryptjs";
import crypto from "crypto";
import { pool } from "../config/db.js";

const DEFAULT_ADDRESS = {
  street: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
};

const formatUser = (row, includePassword = false) => {
  if (!row) return null;
  const user = {
    _id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone || "",
    address: row.address || { ...DEFAULT_ADDRESS },
    isActive: row.is_active !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includePassword) {
    user.password = row.password;
  }
  return user;
};

const User = {
  async findByEmail(email) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE email = $1 LIMIT 1",
      [email.toLowerCase().trim()]
    );
    return formatUser(rows[0], true);
  },

  async findById(id, { includePassword = false } = {}) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE id = $1 LIMIT 1",
      [id]
    );
    return formatUser(rows[0], includePassword);
  },

  async create({ name, email, password, role = "user", phone = "", address = DEFAULT_ADDRESS }) {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password, role, phone, address)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        name.trim(),
        email.toLowerCase().trim(),
        hashedPassword,
        role === "admin" ? "admin" : "user",
        phone,
        JSON.stringify({ ...DEFAULT_ADDRESS, ...address }),
      ]
    );
    return formatUser(rows[0], false);
  },

  async updateById(id, { name, email, phone, address, password }) {
    const existing = await this.findById(id, { includePassword: true });
    if (!existing) return null;

    const nextName = name !== undefined && name.trim() ? name.trim() : existing.name;
    const nextEmail = email !== undefined && email.trim() ? email.toLowerCase().trim() : existing.email;
    const nextPhone = phone !== undefined ? phone : existing.phone;
    const nextAddress = address
      ? { ...existing.address, ...address }
      : existing.address;

    let nextPassword = existing.password;
    if (password) {
      const salt = await bcrypt.genSalt(12);
      nextPassword = await bcrypt.hash(password, salt);
    }

    const { rows } = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, phone = $3, address = $4, password = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [nextName, nextEmail, nextPhone, JSON.stringify(nextAddress), nextPassword, id]
    );
    return formatUser(rows[0], false);
  },

  async createResetToken(email) {
    const rawToken = crypto.randomBytes(20).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    const { rowCount } = await pool.query(
      `UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE email = $3`,
      [hashedToken, expires, email.toLowerCase().trim()]
    );
    if (rowCount === 0) return null;
    return rawToken;
  },

  async resetPasswordWithToken(rawToken, newPassword) {
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    const { rows } = await pool.query(
      `SELECT id FROM users
       WHERE reset_token = $1 AND reset_token_expires > NOW()
       LIMIT 1`,
      [hashedToken]
    );
    if (rows.length === 0) return null;

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    const { rows: updated } = await pool.query(
      `UPDATE users
       SET password = $1, reset_token = NULL, reset_token_expires = NULL, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [hashedPassword, rows[0].id]
    );
    return formatUser(updated[0], false);
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return bcrypt.compare(candidatePassword, hashedPassword);
  },

  async deleteAll() {
    await pool.query("DELETE FROM users");
  },
};

export default User;
