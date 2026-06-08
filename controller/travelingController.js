import db from "../config/db.js";

// 1️⃣ Add new travel content creator
export const createTraveling = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO traveling (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Travel content creator added", id: result.insertId });
  });
};

// 2️⃣ Get all travel creators
export const getTraveling = (req, res) => {
  const sql = "SELECT * FROM traveling ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update travel creator
export const updateTraveling = (req, res) => {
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
  const sql = `UPDATE traveling SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Travel creator not found" });

    res.json({ message: "Travel creator updated successfully" });
  });
};

// 4️⃣ Delete travel creator
export const deleteTraveling = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM traveling WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Travel creator not found" });

    res.json({ message: "Travel creator deleted successfully" });
  });
};

// 5️⃣ Vote for travel creator (WITH votes table like Musician)
export const voteTraveling = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  if (!userId || !nomineeName)
    return res.status(400).json({ message: "User ID and nomineeName required" });

  const insertVote =
    "INSERT INTO votes (user_id, nominee_name, category) VALUES (?, ?, 'traveling')";
  const updateVote =
    "UPDATE traveling SET vote_count = vote_count + 1 WHERE id = ?";

  db.query(insertVote, [userId, nomineeName], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });

    db.query(updateVote, [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });

      res.json({ message: "Vote added successfully 🗳️" });
    });
  });
};

// 6️⃣ UNVOTE
export const unvoteTraveling = (req, res) => {
  const { userId } = req.params;

  const getVote =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'traveling'";

  db.query(getVote, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0)
      return res.status(404).json({ message: "No vote found" });

    const nomineeName = results[0].nominee_name;

    const deleteVote =
      "DELETE FROM votes WHERE user_id = ? AND category = 'traveling'";
    const updateCount =
      "UPDATE traveling SET vote_count = vote_count - 1 WHERE name = ? AND vote_count > 0";

    db.query(deleteVote, [userId], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });

      db.query(updateCount, [nomineeName], (err3) => {
        if (err3) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote undone successfully" });
      });
    });
  });
};

// 7️⃣ CHECK VOTE
export const checkVoteTraveling = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'traveling'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};