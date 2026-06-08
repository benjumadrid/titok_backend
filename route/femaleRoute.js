import express from "express";
import {
  createFemale,
  getFemale,
  updateFemale,
  deleteFemale,
  voteFemale,
  unvoteFemale,
  checkVoteFemale
} from "../controller/femaleController.js";

const router = express.Router();

router.post("/add", createFemale);
router.get("/all", getFemale);
router.put("/update/:id", updateFemale);
router.delete("/delete/:id", deleteFemale);

router.put("/vote/:id", voteFemale);
router.delete("/unvote/:id", unvoteFemale);
router.get("/check/:userId", checkVoteFemale);

export default router;
