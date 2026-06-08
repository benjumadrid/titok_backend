import db from "../config/db.js";

// ADD
export const addLife = (req, res) => {
  const { name, username, followers } = req.body;

  const sql = "INSERT INTO spinf (name, username, followers) VALUES (?, ?, ?)";

  db.query(sql, [name, username, followers || 0], (err, result) => {
    if (err) return res.status(500).json(err);

    res.status(201).json({
      message: "Creator added successfully",
      id: result.insertId,
    });
  });
};

// GET ALL
export const getAllLife = (req, res) => {
  const sql = "SELECT * FROM spinf ORDER BY vote_count DESC";

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// UPDATE
export const updateLife = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  const sql =
    "UPDATE spinf SET name=?, username=?, followers=? WHERE id=?";

  db.query(sql, [name, username, followers, id], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Updated successfully" });
  });
};

// DELETE
export const deleteLife = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM spinf WHERE id=?";

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Deleted successfully" });
  });
};

// VOTE
export const voteLife = (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId) return res.status(400).json({ message: "User ID required" });

  const checkVote =
    "SELECT * FROM votes WHERE user_id=? AND category='life'";

  db.query(checkVote, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length > 0) {
      return res.status(400).json({
        message: "You already voted",
        votedFor: result[0].nominee_name,
      });
    }

    const updateVote =
      "UPDATE spinf SET vote_count = vote_count + 1 WHERE id=?";

    db.query(updateVote, [id], (err) => {
      if (err) return res.status(500).json(err);

      const insertVote = `
        INSERT INTO votes (user_id, nominee_id, nominee_name, category)
        VALUES (?, ?, (SELECT name FROM spinf WHERE id=?), 'life')
      `;

      db.query(insertVote, [userId, id, id], (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Vote added successfully" });
      });
    });
  });
};

// CHECK VOTE
export const checkLifeVote = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id=? AND category='life'";

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length > 0) {
      res.json({
        hasVoted: true,
        votedFor: result[0].nominee_name,
      });
    } else {
      res.json({ hasVoted: false });
    }
  });
};

// UNDO
export const undoLifeVote = (req, res) => {
  const { userId } = req.params;

  const getVote =
    "SELECT nominee_id FROM votes WHERE user_id=? AND category='life'";

  db.query(getVote, [userId], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length === 0)
      return res.status(400).json({ message: "No vote found" });

    const nomineeId = result[0].nominee_id;

    const decrement =
      "UPDATE spinf SET vote_count = vote_count - 1 WHERE id=?";

    db.query(decrement, [nomineeId], (err) => {
      if (err) return res.status(500).json(err);

      const deleteVote =
        "DELETE FROM votes WHERE user_id=? AND category='life'";

      db.query(deleteVote, [userId], (err) => {
        if (err) return res.status(500).json(err);

        res.json({ message: "Vote undone successfully" });
      });
    });
  });
};