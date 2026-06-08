import express from "express";
import {
  addSocial,
  getAllSocial,
  updateSocial,
  deleteSocial,
  voteSocial,
  unvoteSocial,
  checkVoteSocial
} from "../controller/socialController.js";

const router = express.Router();

router.post("/add", addSocial);
router.get("/all", getAllSocial);
router.put("/update/:id", updateSocial);
router.delete("/delete/:id", deleteSocial);

router.put("/vote/:id", voteSocial);
router.delete("/unvote/:userId", unvoteSocial);
router.get("/check/:userId", checkVoteSocial);

export default router;
