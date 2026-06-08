import express from "express";
import {
  createEdit,
  getEdit,
  updateEdit,
  deleteEdit,
  voteEdit,
  unvoteEdit,
  checkVoteEdit
} from "../controller/editController.js";

const router = express.Router();

// CREATE
router.post("/add", createEdit);

// READ
router.get("/all", getEdit);

// UPDATE
router.put("/update/:id", updateEdit);

// DELETE
router.delete("/delete/:id", deleteEdit);

// VOTE
router.post("/vote/:id", voteEdit);

// UNVOTE
router.delete("/unvote/:userId", unvoteEdit);

// CHECK VOTE STATUS
router.get("/check/:userId", checkVoteEdit);

export default router;
