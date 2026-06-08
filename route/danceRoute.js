import express from "express";
import {
  createDance,
  getDance,
  updateDance,
  deleteDance,
  voteDance,
  unvoteDance,
  checkVoteDance
} from "../controller/danceController.js";

const router = express.Router();

router.post("/add", createDance);
router.get("/all", getDance);
router.put("/update/:id", updateDance);
router.delete("/delete/:id", deleteDance);

router.put("/vote/:id", voteDance);
router.delete("/unvote/:userId", unvoteDance);
router.get("/check/:userId", checkVoteDance);

export default router;
