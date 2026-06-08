import db from "../config/db.js";

// 1️⃣ Add Female creator
export const createFemale = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO female (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    res.status(201).json({
      message: "Female nominee added",
      id: result.insertId
    });
  });
};

// 2️⃣ Get all female creators
export const getFemale = (req, res) => {
  const sql = "SELECT * FROM female ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update female creator
export const updateFemale = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE female SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Female nominee not found" });
    res.json({ message: "Female nominee updated successfully" });
  });
};

// 4️⃣ Delete female creator
export const deleteFemale = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM female WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Female nominee not found" });
    res.json({ message: "Female nominee deleted successfully" });
  });
};

// 5️⃣ Vote female creator (with user tracking)
export const voteFemale = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  // Check if user already voted in female category
  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'female'";
  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) return res.status(400).json({ message: "You have already voted in Female category" });

    // Add vote count
    const voteSql = "UPDATE female SET vote_count = vote_count + 1 WHERE id = ?";
    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // Record vote
      const recordSql = "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'female')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote female
export const unvoteFemale = (req, res) => {
  const { id } = req.params; // userId
  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'female'";
  db.query(getSql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "No vote found to undo" });

    const nomineeId = results[0].nominee_id;
    const voteSql = "UPDATE female SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'female'";
      db.query(deleteSql, [id], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check vote status female
export const checkVoteFemale = (req, res) => {
  const { userId } = req.params;
  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'female'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};
