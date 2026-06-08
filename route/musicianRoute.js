import express from "express";
import {
  createMusician,
  getMusician,
  updateMusician,
  deleteMusician,
  voteMusician,
  unvoteMusician,
  checkVoteMusician
} from "../controller/musicianController.js";

const router = express.Router();

// CREATE
router.post("/add", createMusician);

// READ
router.get("/all", getMusician);

// UPDATE
router.put("/update/:id", updateMusician);

// DELETE
router.delete("/delete/:id", deleteMusician);

// VOTE
router.put("/vote/:id", voteMusician);

// UNVOTE
router.delete("/unvote/:userId", unvoteMusician);

// CHECK VOTE
router.get("/check/:userId", checkVoteMusician);

export default router;