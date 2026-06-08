import express from "express";
import { getLeader } from "../controller/leaderController.js";

const router = express.Router();

router.get("/:category", getLeader);

export default router;