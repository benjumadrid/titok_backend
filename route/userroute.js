import express from "express";
import {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  loginUser, // ✅ import loginUser
} from "../controller/usercontroller.js";

const router = express.Router();

// 1️⃣ Create a new user
router.post("/users", createUser);

// 2️⃣ Get all users
router.get("/users", getUsers);

// 3️⃣ Update a user by ID
router.put("/users/:id", updateUser);

// 4️⃣ Delete a user by ID
router.delete("/users/:id", deleteUser);

// 5️⃣ Login user
router.post("/users/login", loginUser); // ✅ new login route

export default router;
