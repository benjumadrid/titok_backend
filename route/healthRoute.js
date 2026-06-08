import express from "express";
import {
  addHealth,
  getAllHealth,
  updateHealth,
  deleteHealth,
  voteHealth,
  unvoteHealth,
  checkVoteHealth,
} from "../controller/healthController.js";

const router = express.Router();

// CREATE
router.post("/add", addHealth);

// READ
router.get("/all", getAllHealth);

// UPDATE
router.put("/update/:id", updateHealth);

// DELETE
router.delete("/delete/:id", deleteHealth);

// VOTE
router.post("/vote/:id", voteHealth);

// UNVOTE
router.delete("/unvote/:userId", unvoteHealth);

// CHECK VOTE
router.get("/check/:userId", checkVoteHealth);

export default router;
