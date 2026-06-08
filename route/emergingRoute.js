import express from "express";
import {
  createEmerging,
  getEmerging,
  updateEmerging,
  deleteEmerging,
  voteEmerging,
  unvoteEmerging,
  checkVoteEmerging,
} from "../controller/emergingController.js";

const router = express.Router();

// CREATE
router.post("/add", createEmerging);

// READ
router.get("/all", getEmerging);

// UPDATE
router.put("/update/:id", updateEmerging);

// DELETE
router.delete("/delete/:id", deleteEmerging);

// VOTE
router.put("/vote/:id", voteEmerging);

// UNVOTE
router.delete("/unvote/:userId", unvoteEmerging);

// CHECK VOTE
router.get("/check/:userId", checkVoteEmerging);

export default router;