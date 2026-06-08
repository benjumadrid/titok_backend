import express from "express";
import {
  createTraveling,
  getTraveling,
  updateTraveling,
  deleteTraveling,
  voteTraveling,
  unvoteTraveling,
  checkVoteTraveling,
} from "../controller/travelingController.js";

const router = express.Router();

// CREATE
router.post("/add", createTraveling);

// READ
router.get("/all", getTraveling);

// UPDATE
router.put("/update/:id", updateTraveling);

// DELETE
router.delete("/delete/:id", deleteTraveling);

// VOTE
router.put("/vote/:id", voteTraveling);

// UNVOTE
router.delete("/unvote/:userId", unvoteTraveling);

// CHECK VOTE
router.get("/check/:userId", checkVoteTraveling);

export default router;