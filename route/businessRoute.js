import express from "express";
import {
  createBusiness,
  getBusiness,
  updateBusiness,
  deleteBusiness,
  voteBusiness
} from "../controller/businessController.js"; // singular folder

const router = express.Router();

// CREATE
router.post("/add", createBusiness);

// READ
router.get("/all", getBusiness);

// UPDATE
router.put("/update/:id", updateBusiness);

// DELETE
router.delete("/delete/:id", deleteBusiness);

// VOTE
router.post("/vote/:id", voteBusiness);

export default router;
