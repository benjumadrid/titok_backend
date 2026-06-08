import db from "../config/db.js";

// Get leader for a specific category
export const getLeader = async (req, res) => {
  const { category } = req.params;

  try {
    // Example query: get the leader with the most votes in this category
    const [rows] = await db.query(
      "SELECT name, username, followers, vote_count FROM ?? ORDER BY vote_count DESC LIMIT 1",
      [category]
    );

    // If no leader yet, return null
    if (!rows.length) return res.json(null);

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};