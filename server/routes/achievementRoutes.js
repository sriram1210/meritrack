import express from "express";
import {
  createAchievement,
  getMyAchievements,
  getAllAchievements,
  getAchievementById,
  approveAchievement,
  rejectAchievement,
  deleteAchievement
} from "../controllers/achievementController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router
  .route("/")
  .post(protect, authorizeRoles("STUDENT"), createAchievement)
  .get(protect, authorizeRoles("FACULTY", "ADMIN"), getAllAchievements);

router.get("/my", protect, authorizeRoles("STUDENT"), getMyAchievements);

router
  .route("/:id")
  .get(protect, getAchievementById)
  .delete(protect, deleteAchievement);

router.put("/:id/approve", protect, authorizeRoles("FACULTY", "ADMIN"), approveAchievement);
router.put("/:id/reject", protect, authorizeRoles("FACULTY", "ADMIN"), rejectAchievement);

export default router;
