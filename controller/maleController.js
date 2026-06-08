import db from "../config/db.js";

// 1️⃣ Add male creator
export const createMale = (req, res) => {
  const { name, username, followers } = req.body;

  if (!name || !username) {
    return res.status(400).json({ message: "Name and username are required" });
  }

  const sql = "INSERT INTO male (name, username, followers) VALUES (?, ?, ?)";
  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    res.status(201).json({
      message: "Male nominee added",
      id: result.insertId
    });
  });
};



// 2️⃣ Get all male creators
export const getMale = (req, res) => {
  const sql = "SELECT * FROM male ORDER BY vote_count DESC";

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};



// 3️⃣ Update male creator (flexible fields like review)
export const updateMale = (req, res) => {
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

  const sql = `UPDATE male SET ${fields.join(", ")} WHERE id = ?`;

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Male nominee not found" });
    }

    res.json({ message: "Male nominee updated successfully" });
  });
};



// 4️⃣ Delete male creator
export const deleteMale = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM male WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Male nominee not found" });
    }

    res.json({ message: "Male nominee deleted successfully" });
  });
};



// 5️⃣ Vote male creator (with user tracking like review)
export const voteMale = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  // check if user already voted in male category
  const checkSql =
    "SELECT * FROM votes WHERE user_id = ? AND category = 'male'";

  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      return res.status(400).json({
        message: "You have already voted in Male category"
      });
    }

    // add vote count
    const voteSql =
      "UPDATE male SET vote_count = vote_count + 1 WHERE id = ?";

    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      // record vote
      const recordSql =
        "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'male')";

      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};



// 6️⃣ Undo vote male
export const unvoteMale = (req, res) => {
  const { id } = req.params; // userId

  const getSql =
    "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'male'";

  db.query(getSql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length === 0) {
      return res.status(404).json({ message: "No vote found to undo" });
    }

    const nomineeId = results[0].nominee_id;

    const voteSql =
      "UPDATE male SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";

    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const deleteSql =
        "DELETE FROM votes WHERE user_id = ? AND category = 'male'";

      db.query(deleteSql, [id], (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};



// 7️⃣ Check vote status male
export const checkVoteMale = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'male'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (results.length > 0) {
      res.json({
        hasVoted: true,
        votedFor: results[0].nominee_name
      });
    } else {
      res.json({ hasVoted: false });
    }
  });
};
