import express from "express";
import {
  createInformative,
  getInformative,
  updateInformative,
  deleteInformative,
  voteInformative,
  unvoteInformative,
  checkVoteInformative,
} from "../controller/informativeController.js";

const router = express.Router();

// CREATE
router.post("/add", createInformative);

// READ
router.get("/all", getInformative);

// UPDATE
router.put("/update/:id", updateInformative);

// DELETE
router.delete("/delete/:id", deleteInformative);

// VOTE
router.put("/vote/:id", voteInformative);

// UNVOTE
router.delete("/unvote/:userId", unvoteInformative);

// CHECK VOTE
router.get("/check/:userId", checkVoteInformative);

export default router;