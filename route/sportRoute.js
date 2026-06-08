import express from "express";
import {
  addSport,
  getAllSport,
  updateSport,
  deleteSport,
  voteSport,
  unvoteSport,
  checkVoteSport
} from "../controller/sportController.js";

const router = express.Router();

// CREATE
router.post("/add", addSport);

// READ
router.get("/all", getAllSport);

// UPDATE
router.put("/update/:id", updateSport);

// DELETE
router.delete("/delete/:id", deleteSport);

// VOTE
router.put("/vote/:id", voteSport);

// UNVOTE
router.delete("/unvote/:userId", unvoteSport);

// CHECK VOTE
router.get("/check/:userId", checkVoteSport);

export default router;