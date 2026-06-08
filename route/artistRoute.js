import express from "express";
import {
  addArtist,
  getAllArtist,
  updateArtist,
  deleteArtist,
  voteArtist,
  unvoteArtist,
  checkVoteArtist
} from "../controller/artistController.js";

const router = express.Router();

// CRUD
router.post("/add", addArtist);
router.get("/all", getAllArtist);
router.put("/update/:id", updateArtist);
router.delete("/delete/:id", deleteArtist);

// Voting
router.put("/vote/:id", voteArtist);
router.delete("/unvote/:userId", unvoteArtist);
router.get("/check/:userId", checkVoteArtist);

export default router;