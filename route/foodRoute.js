import express from "express";
import {
  addFood,
  getAllFood,
  updateFood,
  deleteFood,
  voteFood,
  checkFoodVote,
  undoFoodVote
} from "../controller/foodController.js";

const router = express.Router();

router.post("/add", addFood);
router.get("/all", getAllFood);
router.put("/update/:id", updateFood);
router.delete("/delete/:id", deleteFood);

router.put("/vote/:id", voteFood);
router.get("/check/:userId", checkFoodVote);
router.delete("/unvote/:userId", undoFoodVote);

export default router;