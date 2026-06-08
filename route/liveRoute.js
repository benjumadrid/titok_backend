import express from "express";
import {
  addLive,
  getAllLive,
  updateLive,
  deleteLive,
  voteLive,
  checkLiveVote,
  undoLiveVote
} from "../controller/liveController.js";

const router = express.Router();

router.post("/add", addLive);
router.get("/all", getAllLive);
router.put("/update/:id", updateLive);
router.delete("/delete/:id", deleteLive);

router.put("/vote/:id", voteLive);
router.get("/check/:userId", checkLiveVote);
router.delete("/unvote/:userId", undoLiveVote);

export default router;