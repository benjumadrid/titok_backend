import express from "express";
import {
  addMemer,
  getAllMemer,
  updateMemer,
  deleteMemer,
  voteMemer,
  checkMemerVote,
  undoMemerVote
} from "../controller/memerController.js";

const router = express.Router();

// CRUD routes
router.post("/add", addMemer);
router.get("/all", getAllMemer);
router.put("/update/:id", updateMemer);
router.delete("/delete/:id", deleteMemer);

// Voting routes
router.put("/vote/:id", voteMemer);
router.get("/check/:userId", checkMemerVote);
router.delete("/unvote/:userId", undoMemerVote);

export default router;