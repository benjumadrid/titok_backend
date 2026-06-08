import express from "express";

import {
  voteBest,
  unvoteBest,
  checkVote,
  getBest,
  createBest,
  updateBest,
  deleteBest
} from "../controller/bestController.js";

const router = express.Router();

// routes
router.get("/all", getBest);
router.post("/create", createBest);
router.put("/update/:id", updateBest);
router.delete("/delete/:id", deleteBest);
router.post("/vote/:id", voteBest);
router.post("/unvote/:id", unvoteBest);
router.get("/check-vote/:userId", checkVote);

export default router;
