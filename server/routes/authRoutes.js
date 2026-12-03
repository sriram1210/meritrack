import express from "express";
import {
  registerUser,
  loginUser,
  getMe,
  updateMyProfile,
  changePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateMyProfile);
router.put("/password", protect, changePassword);

export default router;
