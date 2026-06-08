import db from "../config/db.js";

// 1️⃣ Create dancer
export const createDance = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO dance (name, username, followers) VALUES (?, ?, ?)";

  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(201).json({ message: "Dancer added", id: result.insertId });
  });
};

// 2️⃣ Get all dancers
export const getDance = (req, res) => {
  const sql = "SELECT * FROM dance ORDER BY vote_count DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};

// 3️⃣ Update dancer
export const updateDance = (req, res) => {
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
  const sql = `UPDATE dance SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Dancer not found" });

    res.json({ message: "Dancer updated successfully" });
  });
};

// 4️⃣ Delete dancer
export const deleteDance = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM dance WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Dancer not found" });

    res.json({ message: "Dancer deleted successfully" });
  });
};



// =========================
// ✅ VOTING SYSTEM (MATCH SOCIAL/EDIT)
// =========================

// 5️⃣ Vote dancer with user tracking
export const voteDance = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  // check already voted
  const checkSql =
    "SELECT * FROM votes WHERE user_id = ? AND category = 'dance'";

  db.query(checkSql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (rows.length > 0)
      return res.status(400).json({ message: "You already voted in Dance category" });

    // increase vote
    db.query(
      "UPDATE dance SET vote_count = vote_count + 1 WHERE id = ?",
      [id],
      (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        // record vote
        db.query(
          "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'dance')",
          [userId, id, nomineeName],
          (err) => {
            if (err) return res.status(500).json({ message: "Database error" });

            res.json({ message: "Vote added successfully 🗳️" });
          }
        );
      }
    );
  });
};


// 6️⃣ Undo vote
export const unvoteDance = (req, res) => {
  const { userId } = req.params;

  const getSql =
    "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'dance'";

  db.query(getSql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (rows.length === 0)
      return res.status(404).json({ message: "No vote found" });

    const nomineeId = rows[0].nominee_id;

    db.query(
      "UPDATE dance SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0",
      [nomineeId],
      (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        db.query(
          "DELETE FROM votes WHERE user_id = ? AND category = 'dance'",
          [userId],
          (err) => {
            if (err) return res.status(500).json({ message: "Database error" });
            res.json({ message: "Vote removed successfully" });
          }
        );
      }
    );
  });
};


// 7️⃣ Check vote status
export const checkVoteDance = (req, res) => {
  const { userId } = req.params;

  db.query(
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'dance'",
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (rows.length > 0) {
        res.json({ hasVoted: true, votedFor: rows[0].nominee_name });
      } else {
        res.json({ hasVoted: false });
      }
    }
  );
};
