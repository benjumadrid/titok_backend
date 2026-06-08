import express from "express";
import cors from "cors";
import db from "./config/db.js";
import userRoutes from "./route/userroute.js"; // folder is "route", not "routes"
import bestRoutes from "./route/bestRoute.js";
import maleRoutes from "./route/maleRoute.js";
import femaleRoutes from "./route/femaleRoute.js";
import socialRoutes from "./route/socialRoute.js";
import healthRoutes from "./route/healthRoute.js";
import businessRoutes from "./route/businessRoute.js";
import editRoutes from "./route/editRoute.js";
import danceRoutes from "./route/danceRoute.js";
import musicianRoutes from "./route/musicianRoute.js";
import travelingRoutes from "./route/travelingRoute.js";
import reviewRoutes from "./route/reviewRoute.js";
import informativeRoutes from "./route/informativeRoute.js";
import emergingRoutes from "./route/emergingRoute.js";
import sportRoute from "./route/sportRoute.js";
import styleRoute from "./route/styleRoute.js";
import artistRoute from "./route/artistRoute.js";
import inspirationRoute from "./route/inspirationRoute.js";
import foodRoute from "./route/foodRoute.js";
import liveRoute from "./route/liveRoute.js";
import memerRoute from "./route/memerRoute.js";
import melaRoute from "./route/melaRoute.js";
import dressRoute from "./route/dressRoute.js";
import leaderRoute from "./route/leaderRoute.js";
import lifeRoute from "./route/lifeRoute.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/best", bestRoutes);
app.use("/api/male", maleRoutes);
app.use("/api/female", femaleRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/health", healthRoutes)
app.use("/api/business", businessRoutes);
app.use("/api/edit", editRoutes);
app.use("/api/dance", danceRoutes);
app.use("/api/musician", musicianRoutes);
app.use("/api/traveling", travelingRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/informative", informativeRoutes);
app.use("/api/emerging", emergingRoutes);
app.use("/api/sport", sportRoute);
app.use("/api/style", styleRoute);
app.use("/api/artist", artistRoute);
app.use("/api/inspiration", inspirationRoute);
app.use("/api/food", foodRoute);
app.use("/api/live", liveRoute);
app.use("/api/memer", memerRoute);
app.use("/api/mela", melaRoute);
app.use("/api/dress", dressRoute);
app.use("/api/leader", leaderRoute);
app.use("/api/life", lifeRoute);


app.use("/api", userRoutes);
// Test server route
app.get("/", (req, res) => {
  res.send("Backend connected to MySQL (award DB) 🚀");
});

// Test database connection route
app.get("/test-db", (req, res) => {
  db.query("SELECT 1", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Database is working ✅" });
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
