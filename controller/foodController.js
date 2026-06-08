import db from "../config/db.js";

// Add food creator
export const addFood = (req, res) => {
  const { name, username, followers } = req.body;

  const sql =
    "INSERT INTO food (name, username, followers) VALUES (?, ?, ?)";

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
      message: "Food creator added successfully",
      id: result.insertId
    });
  });
};


// Get all food creators
export const getAllFood = (req, res) => {
  const sql = "SELECT * FROM food";

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};


// Update food creator
export const updateFood = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  const sql =
    "UPDATE food SET name=?, username=?, followers=? WHERE id=?";

  db.query(sql, [name, username, followers, id], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "Name or username already exists"
        });
      }
      return res.status(500).json(err);
    }

    res.json({ message: "Food creator updated successfully" });
  });
};


// Delete food creator
export const deleteFood = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM food WHERE id=?";

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Food creator deleted successfully" });
  });
};


// Vote
export const voteFood = (req, res) => {
  const { id } = req.params;
  const { userId, nomineeName } = req.body;

  const voteSql =
    "INSERT INTO votes (user_id, nominee_name, category) VALUES (?, ?, 'food')";

  const updateSql =
    "UPDATE food SET vote_count = vote_count + 1 WHERE id=?";

  db.query(voteSql, [userId, nomineeName], (err) => {
    if (err) return res.status(500).json(err);

    db.query(updateSql, [id], (err2) => {
      if (err2) return res.status(500).json(err2);

      res.json({ message: "Vote added successfully" });
    });
  });
};


// Check if user voted
export const checkFoodVote = (req, res) => {
  const { userId } = req.params;

  const sql =
    "SELECT nominee_name FROM votes WHERE user_id=? AND category='food'";

  db.query(sql, [userId], (err, data) => {
    if (err) return res.status(500).json(err);

    if (data.length > 0) {
      res.json({
        hasVoted: true,
        votedFor: data[0].nominee_name
      });
    } else {
      res.json({ hasVoted: false });
    }
  });
};


// Undo vote
export const undoFoodVote = (req, res) => {
  const { userId } = req.params;

  const getVote =
    "SELECT nominee_name FROM votes WHERE user_id=? AND category='food'";

  db.query(getVote, [userId], (err, data) => {
    if (err) return res.status(500).json(err);

    if (data.length === 0) {
      return res.json({ message: "No vote found" });
    }

    const nominee = data[0].nominee_name;

    const deleteVote =
      "DELETE FROM votes WHERE user_id=? AND category='food'";

    const decreaseVote =
      "UPDATE food SET vote_count = vote_count - 1 WHERE name=?";

    db.query(deleteVote, [userId], (err2) => {
      if (err2) return res.status(500).json(err2);

      db.query(decreaseVote, [nominee], (err3) => {
        if (err3) return res.status(500).json(err3);

        res.json({ message: "Vote undone successfully" });
      });
    });
  });
};