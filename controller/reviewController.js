import db from "../config/db.js"; // always from config

// 1️⃣ Add new review content creator
export const createReview = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO review (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Review content creator added", id: result.insertId });
  });
};

// 2️⃣ Get all review creators
export const getReview = (req, res) => {
  const sql = "SELECT * FROM review ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update review creator
export const updateReview = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE review SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Review creator not found" });
    res.json({ message: "Review creator updated successfully" });
  });
};

// 4️⃣ Delete review creator
export const deleteReview = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM review WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Review creator not found" });
    res.json({ message: "Review creator deleted successfully" });
  });
};

// 5️⃣ Vote for review creator (with user tracking)
export const voteReview = (req, res) => {
  const { id } = req.params; // nominee ID
  const { userId, nomineeName } = req.body;

  // Check if user already voted in review category
  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'review'";
  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      return res.status(400).json({ message: "You have already voted in Review category" });
    }

    // Add vote to review nominee
    const voteSql = "UPDATE review SET vote_count = vote_count + 1 WHERE id = ?";
    db.query(voteSql, [id], (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // Record the vote in votes table
      const recordSql = "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'review')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote for review creator
export const unvoteReview = (req, res) => {
  const { id } = req.params; // userId

  // Get the vote record
  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'review'";
  db.query(getSql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length === 0) {
      return res.status(404).json({ message: "No vote found to undo" });
    }

    const nomineeId = results[0].nominee_id;

    // Decrease vote count
    const voteSql = "UPDATE review SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // Delete vote record
      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'review'";
      db.query(deleteSql, [id], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check if user has voted in review category
export const checkVoteReview = (req, res) => {
  const { userId } = req.params;

  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'review'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};
