import express from "express";
import {
  createReview,
  getReview,
  updateReview,
  deleteReview,
  voteReview,
  unvoteReview,
  checkVoteReview,
} from "../controller/reviewController.js";

const router = express.Router();

// CREATE
router.post("/add", createReview);

// READ
router.get("/all", getReview);

// UPDATE
router.put("/update/:id", updateReview);

// DELETE
router.delete("/delete/:id", deleteReview);

// VOTE
router.post("/vote/:id", voteReview);
router.post("/unvote/:id", unvoteReview);
router.get("/check-vote/:userId", checkVoteReview);

export default router;
