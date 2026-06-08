import db from "../config/db.js"; // Always use config/db.js as you said

// 1️⃣ Add a new TikToker in business category
export const createBusiness = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO business (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.status(201).json({ message: "Business TikToker added", id: result.insertId });
  });
};

// 2️⃣ Get all TikTokers in business category
export const getBusiness = (req, res) => {
  const sql = "SELECT * FROM business ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update business TikToker info
export const updateBusiness = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE business SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "TikToker not found" });

    res.json({ message: "TikToker updated successfully" });
  });
};

// 4️⃣ Delete a business TikToker
export const deleteBusiness = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM business WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "TikToker not found" });

    res.json({ message: "TikToker deleted successfully" });
  });
};

// 5️⃣ Vote for business TikToker
export const voteBusiness = (req, res) => {
  const { id } = req.params;
  const sql = "UPDATE business SET vote_count = vote_count + 1 WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "TikToker not found" });

    res.json({ message: "Vote added successfully 🗳️" });
  });
};
