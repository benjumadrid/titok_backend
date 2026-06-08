import express from "express";
import {
  addInspiration,
  getAllInspiration,
  updateInspiration,
  deleteInspiration,
  voteInspiration,
  unvoteInspiration,
  checkVoteInspiration
} from "../controller/inspirationController.js";

const router = express.Router();

router.post("/add", addInspiration);
router.get("/all", getAllInspiration);
router.put("/update/:id", updateInspiration);
router.delete("/delete/:id", deleteInspiration);
router.put("/vote/:id", voteInspiration);
router.delete("/unvote/:userId", unvoteInspiration);
router.get("/check/:userId", checkVoteInspiration);

export default router;