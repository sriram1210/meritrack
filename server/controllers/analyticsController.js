import Achievement from "../models/Achievement.js";
import User from "../models/User.js";

// @desc    Get analytics overview & Recharts data
// @route   GET /api/analytics/overview
// @access  Private (Admin/Faculty)
export const getAnalyticsOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalStudents = await User.countDocuments({ role: "STUDENT" });
    const totalFaculty = await User.countDocuments({ role: "FACULTY" });
    const branches = await User.distinct("branch", { branch: { $ne: "" } });

    const totalAchievements = await Achievement.countDocuments({});
    const approvedAchievements = await Achievement.countDocuments({ status: "APPROVED" });
    const pendingAchievements = await Achievement.countDocuments({ status: "PENDING" });
    const rejectedAchievements = await Achievement.countDocuments({ status: "REJECTED" });

    // Category distribution
    const categoryAgg = await Achievement.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } }
    ]);
    const categoryDistribution = categoryAgg.map((item) => ({
      name: item._id || "ACADEMIC",
      category: item._id || "ACADEMIC",
      count: item.count
    }));

    // Level distribution
    const levelAgg = await Achievement.aggregate([
      { $group: { _id: "$level", count: { $sum: 1 } } }
    ]);
    const levelDistribution = levelAgg.map((item) => ({
      name: item._id || "COLLEGE",
      level: item._id || "COLLEGE",
      count: item.count
    }));

    // Status breakdown
    const statusDistribution = [
      { name: "Approved", count: approvedAchievements, color: "#10B981" },
      { name: "Pending", count: pendingAchievements, color: "#F59E0B" },
      { name: "Rejected", count: rejectedAchievements, color: "#EF4444" }
    ];

    return res.json({
      summary: {
        totalUsers,
        totalStudents,
        totalFaculty,
        totalDepartments: branches.length,
        totalAchievements,
        approvedAchievements,
        pendingAchievements,
        rejectedAchievements
      },
      categories: categoryDistribution,
      levels: levelDistribution,
      statuses: statusDistribution
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
