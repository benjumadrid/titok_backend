import express from "express";
import {
  addDress,
  getAllDress,
  updateDress,
  deleteDress,
  voteDress
} from "../controller/dressController.js";

const router = express.Router();

router.post("/add", addDress);
router.get("/all", getAllDress);
router.put("/update/:id", updateDress);
router.delete("/delete/:id", deleteDress);
router.put("/vote/:id", voteDress);

export default router;
