import db from "../config/db.js";

// 1️⃣ Add memer
export const addMemer = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO memer (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "This memer is already registered" });
      }
      return res.status(500).json({ message: "Database error" });
    }
    res.status(201).json({ message: "Memer added successfully", id: result.insertId });
  });
};

// 2️⃣ Get all memers
export const getAllMemer = (req, res) => {
  const sql = "SELECT * FROM memer ORDER BY vote_count DESC";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(data);
  });
};

// 3️⃣ Update memer
export const updateMemer = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE memer SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Name or username already exists" });
      }
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: "Memer not found" });
    res.json({ message: "Memer updated successfully" });
  });
};

// 4️⃣ Delete memer
export const deleteMemer = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM memer WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Memer not found" });
    res.json({ message: "Memer deleted successfully" });
  });
};

// 5️⃣ Vote memer
export const voteMemer = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'memer'";
  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) return res.status(400).json({ message: "You have already voted in Memer category" });

    const voteSql = "UPDATE memer SET vote_count = COALESCE(vote_count,0) + 1 WHERE id = ?";
    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const recordSql = "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'memer')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote memer
export const undoMemerVote = (req, res) => {
  const { userId } = req.params;

  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'memer'";
  db.query(getSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "No vote found to undo" });

    const nomineeId = results[0].nominee_id;
    const voteSql = "UPDATE memer SET vote_count = GREATEST(COALESCE(vote_count,1) - 1, 0) WHERE id = ?";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'memer'";
      db.query(deleteSql, [userId], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check vote status memer
export const checkMemerVote = (req, res) => {
  const { userId } = req.params;

  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'memer'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};