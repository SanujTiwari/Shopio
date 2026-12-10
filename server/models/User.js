import bcrypt from "bcryptjs";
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
        role,
        phone,
        JSON.stringify({ ...DEFAULT_ADDRESS, ...address }),
      ]
    );
    return formatUser(rows[0], false);
  },

  async updateById(id, { name, phone, address, password }) {
    const existing = await this.findById(id, { includePassword: true });
    if (!existing) return null;

    const nextName = name !== undefined ? name.trim() : existing.name;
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
       SET name = $1, phone = $2, address = $3, password = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [nextName, nextPhone, JSON.stringify(nextAddress), nextPassword, id]
    );
    return formatUser(rows[0], false);
  },

  async comparePassword(candidatePassword, hashedPassword) {
    return bcrypt.compare(candidatePassword, hashedPassword);
  },

  async deleteAll() {
    await pool.query("DELETE FROM users");
  },
};

export default User;
