import db from "../config/db.js";

// 1️⃣ Add new informative content creator
export const createInformative = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO informative (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Informative content creator added", id: result.insertId });
  });
};

// 2️⃣ Get all informative creators
export const getInformative = (req, res) => {
  const sql = "SELECT * FROM informative ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update informative creator
export const updateInformative = (req, res) => {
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
  const sql = `UPDATE informative SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Informative creator not found" });

    res.json({ message: "Informative creator updated successfully" });
  });
};

// 4️⃣ Delete informative creator
export const deleteInformative = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM informative WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Informative creator not found" });

    res.json({ message: "Informative creator deleted successfully" });
  });
};

// 5️⃣ Vote for informative creator (WITH votes table)
export const voteInformative = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  if (!userId || !nomineeName)
    return res.status(400).json({ message: "User ID and nomineeName required" });

  const insertVote =
    "INSERT INTO votes (user_id, nominee_name, category) VALUES (?, ?, 'informative')";
  const updateVote =
    "UPDATE informative SET vote_count = vote_count + 1 WHERE id = ?";

  db.query(insertVote, [userId, nomineeName], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });

    db.query(updateVote, [id], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error" });

      res.json({ message: "Vote added successfully 🗳️" });
    });
  });
};

// 6️⃣ UNVOTE - updated
export const unvoteInformative = (req, res) => {
  const { userId } = req.params;

  if (!userId) return res.status(400).json({ message: "User ID required" });

  const getVote =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'informative'";

  db.query(getVote, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error (fetch vote)" });
    if (results.length === 0)
      return res.status(404).json({ message: "No vote found to undo" });

    const nomineeName = results[0].nominee_name;

    const deleteVote =
      "DELETE FROM votes WHERE user_id = ? AND category = 'informative'";
    const updateCount =
      "UPDATE informative SET vote_count = CASE WHEN vote_count > 0 THEN vote_count - 1 ELSE 0 END WHERE name = ?";

    db.query(deleteVote, [userId], (err2) => {
      if (err2) return res.status(500).json({ message: "Database error (delete vote)" });

      db.query(updateCount, [nomineeName], (err3, result) => {
        if (err3) return res.status(500).json({ message: "Database error (update vote count)" });
        if (result.affectedRows === 0)
          return res.status(404).json({ message: "Nominee not found" });

        res.json({ message: "Vote undone successfully 🗳️" });
      });
    });
  });
};

// 7️⃣ CHECK VOTE
export const checkVoteInformative = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'informative'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};