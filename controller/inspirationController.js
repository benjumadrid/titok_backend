import db from "../config/db.js";

// 1️⃣ Add inspirational creator
export const addInspiration = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO inspiration (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "This creator is already registered" });
      }
      return res.status(500).json({ message: "Database error" });
    }

    res.status(201).json({ message: "Inspirational creator added successfully", id: result.insertId });
  });
};

// 2️⃣ Get all inspirational creators (sorted by votes)
export const getAllInspiration = (req, res) => {
  const sql = "SELECT * FROM inspiration ORDER BY vote_count DESC";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(data);
  });
};

// 3️⃣ Update inspirational creator (partial update)
export const updateInspiration = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  // Build dynamic SQL for partial update
  const fields = [];
  const values = [];

  if (name !== undefined) { fields.push("name=?"); values.push(name); }
  if (username !== undefined) { fields.push("username=?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers=?"); values.push(followers); }

  if (fields.length === 0) return res.status(400).json({ message: "No fields to update" });

  const sql = `UPDATE inspiration SET ${fields.join(", ")} WHERE id=?`;
  values.push(id);

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Name or username already exists" });
      }
      return res.status(500).json({ message: "Database error" });
    }

    if (result.affectedRows === 0) return res.status(404).json({ message: "Creator not found" });
    res.json({ message: "Inspirational creator updated successfully" });
  });
};

// 4️⃣ Delete inspirational creator
export const deleteInspiration = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM inspiration WHERE id=?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Creator not found" });
    res.json({ message: "Inspirational creator deleted successfully" });
  });
};

// 5️⃣ Vote inspirational creator
export const voteInspiration = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  if (!userId || !nomineeName) return res.status(400).json({ message: "User ID and nomineeName required" });

  const insertVote = "INSERT INTO votes (user_id, nominee_name, category) VALUES (?, ?, 'inspiration')";
  const updateVote = "UPDATE inspiration SET vote_count = vote_count + 1 WHERE id=?";

  db.query(insertVote, [userId, nomineeName], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });
    db.query(updateVote, [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Vote added successfully 🗳️" });
    });
  });
};

// 6️⃣ Undo vote
export const unvoteInspiration = (req, res) => {
  const { userId } = req.params;

  const getVote = "SELECT nominee_name FROM votes WHERE user_id=? AND category='inspiration'";
  db.query(getVote, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "No vote found" });

    const nomineeName = results[0].nominee_name;
    const deleteVote = "DELETE FROM votes WHERE user_id=? AND category='inspiration'";
    const updateCount = "UPDATE inspiration SET vote_count = vote_count - 1 WHERE name=? AND vote_count > 0";

    db.query(deleteVote, [userId], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });
      db.query(updateCount, [nomineeName], (err3) => {
        if (err3) return res.status(500).json({ message: "Database error" });
        res.json({ message: "Vote undone successfully" });
      });
    });
  });
};

// 7️⃣ Check if user voted
export const checkVoteInspiration = (req, res) => {
  const { userId } = req.params;
  const sql = "SELECT nominee_name FROM votes WHERE user_id=? AND category='inspiration'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    else res.json({ hasVoted: false });
  });
};