import express from "express";
import { getAnalyticsOverview } from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/overview", protect, authorizeRoles("FACULTY", "ADMIN"), getAnalyticsOverview);

export default router;
