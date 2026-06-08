import db from "../config/db.js";

// 1️⃣ Create a new TikToker (edit category)
export const createEdit = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO edit (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Edit TikToker added", id: result.insertId });
  });
};

// 2️⃣ Get all TikTokers
export const getEdit = (req, res) => {
  const sql = "SELECT * FROM edit ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update TikToker info
export const updateEdit = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) fields.push("name = ?"), values.push(name);
  if (username) fields.push("username = ?"), values.push(username);
  if (followers !== undefined) fields.push("followers = ?"), values.push(followers);

  if (fields.length === 0)
    return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE edit SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "TikToker not found" });
    res.json({ message: "TikToker updated successfully" });
  });
};

// 4️⃣ Delete TikToker
export const deleteEdit = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM edit WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "TikToker not found" });
    res.json({ message: "TikToker deleted successfully" });
  });
};

// 5️⃣ Vote for TikToker (with user tracking)
export const voteEdit = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  // Check if user already voted in "edit" category
  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'edit'";
  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0)
      return res.status(400).json({ message: "You already voted in Edit category" });

    // Increment vote_count
    const voteSql = "UPDATE edit SET vote_count = vote_count + 1 WHERE id = ?";
    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // Record vote in votes table
      const recordSql =
        "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'edit')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote
export const unvoteEdit = (req, res) => {
  const { userId } = req.params;

  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'edit'";
  db.query(getSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0)
      return res.status(404).json({ message: "No vote found to undo" });

    const nomineeId = results[0].nominee_id;
    const voteSql = "UPDATE edit SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'edit'";
      db.query(deleteSql, [userId], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check vote status
export const checkVoteEdit = (req, res) => {
  const { userId } = req.params;
  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'edit'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};
