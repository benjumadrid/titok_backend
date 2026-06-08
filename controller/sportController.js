import db from "../config/db.js";

// 1️⃣ Add new sport content creator
export const addSport = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username)
    return res.status(400).json({ message: "Name and username are required" });

  const sql = "INSERT INTO sport (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Sport content creator added", id: result.insertId });
  });
};

// 2️⃣ Get all sport creators
export const getAllSport = (req, res) => {
  const sql = "SELECT * FROM sport ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update sport creator
export const updateSport = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0)
    return res.status(400).json({ message: "Nothing to update" });

  values.push(id);
  const sql = `UPDATE sport SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Sport creator not found" });
    res.json({ message: "Sport creator updated successfully" });
  });
};

// 4️⃣ Delete sport creator
export const deleteSport = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM sport WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Sport creator not found" });
    res.json({ message: "Sport creator deleted successfully" });
  });
};

// 5️⃣ Vote for sport creator (tracks user)
export const voteSport = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  if (!userId || !nomineeName)
    return res.status(400).json({ message: "User ID and nomineeName required" });

  const insertVote = "INSERT INTO votes (user_id, nominee_name, category) VALUES (?, ?, 'sport')";
  const updateVote = "UPDATE sport SET vote_count = vote_count + 1 WHERE id = ?";

  db.query(insertVote, [userId, nomineeName], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });

    db.query(updateVote, [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Vote added successfully 🗳️" });
    });
  });
};

// 6️⃣ Undo vote
export const unvoteSport = (req, res) => {
  const { userId } = req.params;

  const getVote = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'sport'";
  db.query(getVote, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0)
      return res.status(404).json({ message: "No vote found" });

    const nomineeName = results[0].nominee_name;
    const deleteVote = "DELETE FROM votes WHERE user_id = ? AND category = 'sport'";
    const updateCount = "UPDATE sport SET vote_count = vote_count - 1 WHERE name = ? AND vote_count > 0";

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
export const checkVoteSport = (req, res) => {
  const { userId } = req.params;
  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'sport'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};