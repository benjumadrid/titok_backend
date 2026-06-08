import db from "../config/db.js";

// 1️⃣ Add social impact TikToker
export const addSocial = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO social (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Social impact TikToker added", id: result.insertId });
  });
};

// 2️⃣ Get all social impact TikTokers
export const getAllSocial = (req, res) => {
  const sql = "SELECT * FROM social ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update social impact TikToker
export const updateSocial = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE social SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "TikToker not found" });
    res.json({ message: "Social impact TikToker updated successfully" });
  });
};

// 4️⃣ Delete social impact TikToker
export const deleteSocial = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM social WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "TikToker not found" });
    res.json({ message: "Social impact TikToker deleted successfully" });
  });
};

// 5️⃣ Vote social impact TikToker (with user tracking)
export const voteSocial = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  // Check if user already voted
  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'social'";
  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) return res.status(400).json({ message: "You already voted in Social category" });

    // Add vote count
    const voteSql = "UPDATE social SET vote_count = vote_count + 1 WHERE id = ?";
    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // Record vote
      const recordSql = "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'social')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote
export const unvoteSocial = (req, res) => {
  const { userId } = req.params;

  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'social'";
  db.query(getSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "No vote found to undo" });

    const nomineeId = results[0].nominee_id;
    const voteSql = "UPDATE social SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'social'";
      db.query(deleteSql, [userId], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check vote status
export const checkVoteSocial = (req, res) => {
  const { userId } = req.params;
  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'social'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};
