import db from "../config/db.js";

// 1️⃣ Add live nominee
export const addLive = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO live (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    res.status(201).json({
      message: "Live nominee added",
      id: result.insertId
    });
  });
};

// 2️⃣ Get all live nominees
export const getAllLive = (req, res) => {
  const sql = "SELECT * FROM live ORDER BY vote_count DESC";

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update live nominee
export const updateLive = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  let fields = [];
  let values = [];

  if (name) { fields.push("name = ?"); values.push(name); }
  if (username) { fields.push("username = ?"); values.push(username); }
  if (followers !== undefined) { fields.push("followers = ?"); values.push(followers); }

  if (fields.length === 0) {
    return res.status(400).json({ message: "Nothing to update" });
  }

  values.push(id);

  const sql = `UPDATE live SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Live nominee not found" });

    res.json({ message: "Live nominee updated successfully" });
  });
};

// 4️⃣ Delete live nominee
export const deleteLive = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM live WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Live nominee not found" });

    res.json({ message: "Live nominee deleted successfully" });
  });
};

// 5️⃣ Vote live nominee
export const voteLive = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  const checkSql = "SELECT * FROM votes WHERE user_id = ? AND category = 'live'";

  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length > 0) return res.status(400).json({ message: "You have already voted in Live category" });

    const voteSql = "UPDATE live SET vote_count = COALESCE(vote_count, 0) + 1 WHERE id = ?";
    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const recordSql = "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'live')";
      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// 6️⃣ Undo vote live
export const undoLiveVote = (req, res) => {
  const { userId } = req.params;

  const getSql = "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'live'";
  db.query(getSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "No vote found to undo" });

    const nomineeId = results[0].nominee_id;
    const voteSql = "UPDATE live SET vote_count = GREATEST(COALESCE(vote_count,1) - 1, 0) WHERE id = ?";
    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql = "DELETE FROM votes WHERE user_id = ? AND category = 'live'";
      db.query(deleteSql, [userId], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// 7️⃣ Check vote status live
export const checkLiveVote = (req, res) => {
  const { userId } = req.params;

  const sql = "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'live'";
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({ hasVoted: true, votedFor: results[0].nominee_name });
    } else {
      res.json({ hasVoted: false });
    }
  });
};