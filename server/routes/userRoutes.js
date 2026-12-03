import express from "express";
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router
  .route("/")
  .get(protect, authorizeRoles("ADMIN"), getUsers)
  .post(protect, authorizeRoles("ADMIN"), createUser);

router
  .route("/:id")
  .get(protect, authorizeRoles("ADMIN"), getUserById)
  .put(protect, updateUser)
  .delete(protect, authorizeRoles("ADMIN"), deleteUser);

export default router;
