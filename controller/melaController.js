import db from "../config/db.js";

// Add mela creator
export const addMela = (req, res) => {
  const { name, username, followers } = req.body;

  const sql =
    "INSERT INTO mela (name, username, followers) VALUES (?, ?, ?)";

  db.query(sql, [name, username, followers], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "This creator is already registered"
        });
      }
      return res.status(500).json(err);
    }

    res.json({
      message: "Mela award nominee added successfully",
      id: result.insertId
    });
  });
};

// Get all mela creators
export const getAllMela = (req, res) => {
  const sql = "SELECT * FROM mela ORDER BY vote_count DESC";

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// Update mela creator
export const updateMela = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  const sql =
    "UPDATE mela SET name=?, username=?, followers=? WHERE id=?";

  db.query(sql, [name, username, followers, id], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "Name or username already exists"
        });
      }
      return res.status(500).json(err);
    }

    res.json({ message: "Mela nominee updated successfully" });
  });
};

// Delete mela creator
export const deleteMela = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM mela WHERE id=?";

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Mela nominee deleted successfully" });
  });
};

// Vote mela creator
export const voteMela = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  const checkSql =
    "SELECT * FROM votes WHERE user_id = ? AND category = 'mela'";

  db.query(checkSql, [userId], (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length > 0) {
      return res.status(400).json({
        message: "You have already voted in Mela category"
      });
    }

    const voteSql =
      "UPDATE mela SET vote_count = vote_count + 1 WHERE id=?";

    db.query(voteSql, [id], (err) => {
      if (err) return res.status(500).json(err);

      const recordSql =
        "INSERT INTO votes (user_id, nominee_id, nominee_name, category) VALUES (?, ?, ?, 'mela')";

      db.query(recordSql, [userId, id, nomineeName], (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Vote added successfully 🗳️" });
      });
    });
  });
};

// Undo vote mela
export const undoMelaVote = (req, res) => {
  const { id } = req.params; // userId

  const getSql =
    "SELECT nominee_id FROM votes WHERE user_id = ? AND category = 'mela'";

  db.query(getSql, [id], (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(404).json({ message: "No vote found to undo" });
    }

    const nomineeId = results[0].nominee_id;

    const voteSql =
      "UPDATE mela SET vote_count = vote_count - 1 WHERE id = ? AND vote_count > 0";

    db.query(voteSql, [nomineeId], (err) => {
      if (err) return res.status(500).json(err);

      const deleteSql =
        "DELETE FROM votes WHERE user_id = ? AND category = 'mela'";

      db.query(deleteSql, [id], (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Vote removed successfully" });
      });
    });
  });
};

// Check vote mela
export const checkVoteMela = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id = ? AND category = 'mela'";

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json(err);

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