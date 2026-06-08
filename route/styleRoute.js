import express from "express";
import {
  createStyle,
  getStyle,
  updateStyle,
  deleteStyle,
  voteStyle,
  unvoteStyle,
  checkVoteStyle
} from "../controller/styleController.js";

const router = express.Router();

router.post("/add", createStyle);
router.get("/all", getStyle);
router.put("/update/:id", updateStyle);
router.delete("/delete/:id", deleteStyle);

router.put("/vote/:id", voteStyle);
router.delete("/unvote/:id", unvoteStyle);
router.get("/check/:userId", checkVoteStyle);

export default router;