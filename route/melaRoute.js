import express from "express";
import {
  addMela,
  getAllMela,
  updateMela,
  deleteMela,
  voteMela,
  undoMelaVote,
  checkVoteMela
} from "../controller/melaController.js";

const router = express.Router();

router.post("/add", addMela);
router.get("/all", getAllMela);
router.put("/update/:id", updateMela);
router.delete("/delete/:id", deleteMela);

router.put("/vote/:id", voteMela);
router.delete("/unvote/:id", undoMelaVote);
router.get("/check/:userId", checkVoteMela);

export default router;