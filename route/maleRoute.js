import express from "express";
import {
  createMale,
  getMale,
  updateMale,
  deleteMale,
  voteMale,
  unvoteMale,
  checkVoteMale
} from "../controller/maleController.js";

const router = express.Router();

router.post("/add", createMale);
router.get("/all", getMale);
router.put("/update/:id", updateMale);
router.delete("/delete/:id", deleteMale);

router.put("/vote/:id", voteMale);
router.delete("/unvote/:id", unvoteMale);
router.get("/check/:userId", checkVoteMale);

export default router;
