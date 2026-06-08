import db from "../config/db.js";
import bcrypt from "bcrypt";

/* 1️⃣ Create user (hashed password) */
export const createUser = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.query(sql, [username, hashedPassword], (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.status(201).json({ message: "User created", userId: result.insertId });
    });
  } catch {
    res.status(500).json({ message: "Password hashing failed" });
  }
};

/* 2️⃣ Get users */
export const getUsers = (req, res) => {
  const sql = "SELECT id, username, password, created_at FROM users";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

/* 3️⃣ Update user */
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { username, password } = req.body;

  try {
    let fields = [];
    let values = [];

    if (username) {
      fields.push("username = ?");
      values.push(username);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      fields.push("password = ?");
      values.push(hashedPassword);
    }

    if (fields.length === 0)
      return res.status(400).json({ message: "Nothing to update" });

    values.push(id);

    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    db.query(sql, values, (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (result.affectedRows === 0)
        return res.status(404).json({ message: "User not found" });
      res.json({ message: "User updated successfully" });
    });
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
};

/* 4️⃣ Delete user */
export const deleteUser = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM users WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  });
};

/* 5️⃣ Login user (bcrypt verified) */
export const loginUser = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password required" });

  const sql = "SELECT * FROM users WHERE username = ?";
  db.query(sql, [username], async (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0)
      return res.status(404).json({ message: "User not found" });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Incorrect password" });

    res.json({ message: "Login successful", userId: user.id });
  });
};
