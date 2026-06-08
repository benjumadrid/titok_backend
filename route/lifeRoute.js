import express from "express";
import {
  addLife,
  getAllLife,
  updateLife,
  deleteLife,
  voteLife,
  checkLifeVote,
  undoLifeVote
} from "../controller/lifeController.js";

const router = express.Router();

router.post("/add", addLife);
router.get("/all", getAllLife);
router.put("/update/:id", updateLife);
router.delete("/delete/:id", deleteLife);
router.put("/vote/:id", voteLife);
router.get("/check/:userId", checkLifeVote);
router.delete("/unvote/:userId", undoLifeVote);

export default router;