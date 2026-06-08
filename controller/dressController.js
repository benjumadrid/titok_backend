import db from "../config/db.js";

// Add dressing creator
export const addDress = (req, res) => {
  const { name, username, followers } = req.body;

  const sql =
    "INSERT INTO dress (name, username, followers) VALUES (?, ?, ?)";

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
      message: "Dressing TikToker added successfully",
      id: result.insertId
    });
  });
};

// Get all dressing creators
export const getAllDress = (req, res) => {
  const sql = "SELECT * FROM dress";

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// Update dressing creator
export const updateDress = (req, res) => {
  const { id } = req.params;
  const { name, username, followers } = req.body;

  const sql =
    "UPDATE dress SET name=?, username=?, followers=? WHERE id=?";

  db.query(sql, [name, username, followers, id], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "Name or username already exists"
        });
      }
      return res.status(500).json(err);
    }

    res.json({ message: "Dressing TikToker updated successfully" });
  });
};

// Delete dressing creator
export const deleteDress = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM dress WHERE id=?";

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Dressing TikToker deleted successfully" });
  });
};

// Vote dressing creator
export const voteDress = (req, res) => {
  const { id } = req.params;

  const sql =
    "UPDATE dress SET vote_count = vote_count + 1 WHERE id=?";

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Vote added successfully" });
  });
};
