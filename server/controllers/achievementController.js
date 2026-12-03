import Achievement from "../models/Achievement.js";
import AuditLog from "../models/AuditLog.js";
import { formatAchievement } from "../utils/formatters.js";

const STUDENT_POPULATE = "name email rollNumber branch graduationYear";

// @desc    Submit a new achievement
// @route   POST /api/achievements
// @access  Private (Student)
export const createAchievement = async (req, res) => {
  try {
    const {
      title,
      category,
      level,
      description,
      date,
      proofDocumentUrl,
      documentUrl,
      documentURL,
      documentName,
      cgpa,
      sgpa,
      semester,
      academicYear,
    } = req.body;

    const formattedCategory = (category || "ACADEMIC").toUpperCase();
    const formattedLevel = (level || "COLLEGE").toUpperCase();

    const achievement = await Achievement.create({
      student: req.user._id,
      title,
      category: formattedCategory,
      level: formattedLevel,
      description,
      date: date ? new Date(date) : new Date(),
      proofDocumentUrl: proofDocumentUrl || documentUrl || documentURL || "",
      documentName: documentName || "",
      cgpa: cgpa || "",
      sgpa: sgpa || "",
      semester: semester || "",
      academicYear: academicYear || "",
      status: "PENDING",
    });

    await achievement.populate("student", STUDENT_POPULATE);

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: "ACHIEVEMENT_SUBMITTED",
      description: `Student ${req.user.name} submitted achievement '${title}' (${formattedCategory}).`,
      targetId: achievement._id.toString(),
      metadata: { category: formattedCategory, level: formattedLevel },
    });

    return res.status(201).json(formatAchievement(achievement));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get achievements submitted by logged in student
// @route   GET /api/achievements/my
// @access  Private (Student)
export const getMyAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find({ student: req.user._id })
      .populate("student", STUDENT_POPULATE)
      .populate("reviewer", "name email")
      .sort({ createdAt: -1 });

    return res.json(achievements.map(formatAchievement));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get all achievements (with optional filtering)
// @route   GET /api/achievements
// @access  Private (Faculty/Admin)
export const getAllAchievements = async (req, res) => {
  try {
    const { status, category, level, branch, year, search, startDate, endDate } = req.query;
    const filter = {};

    if (status && status !== "all") filter.status = status.toUpperCase();
    if (category && category !== "all") filter.category = category.toUpperCase();
    if (level && level !== "all") filter.level = level.toUpperCase();

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    let achievements = await Achievement.find(filter)
      .populate("student", STUDENT_POPULATE)
      .populate("reviewer", "name email")
      .sort({ createdAt: -1 });

    if (branch && branch !== "all") {
      achievements = achievements.filter(
        (a) => a.student && a.student.branch && a.student.branch.toLowerCase() === branch.toLowerCase()
      );
    }

    if (year && year !== "all") {
      achievements = achievements.filter(
        (a) =>
          a.student &&
          a.student.graduationYear &&
          a.student.graduationYear.toLowerCase().includes(year.toLowerCase())
      );
    }

    if (search) {
      const q = search.toLowerCase();
      achievements = achievements.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          (a.student && a.student.name.toLowerCase().includes(q)) ||
          (a.student && a.student.rollNumber && a.student.rollNumber.toLowerCase().includes(q))
      );
    }

    return res.json(achievements.map(formatAchievement));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get single achievement by ID
// @route   GET /api/achievements/:id
// @access  Private
export const getAchievementById = async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id)
      .populate("student", STUDENT_POPULATE)
      .populate("reviewer", "name email");

    if (!achievement) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    return res.json(formatAchievement(achievement));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Helper shared by approve & reject to avoid duplicate review logic
const reviewAchievement = async (req, res, nextStatus, auditAction, defaultRemark) => {
  try {
    const { remarks } = req.body;
    const achievement = await Achievement.findById(req.params.id);

    if (!achievement) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    achievement.status = nextStatus;
    achievement.reviewer = req.user._id;
    achievement.reviewerRemarks = remarks || defaultRemark;
    achievement.reviewedAt = new Date();

    const updated = await achievement.save();
    await updated.populate("student", STUDENT_POPULATE);
    await updated.populate("reviewer", "name email");

    const verb = nextStatus === "APPROVED" ? "approved" : "rejected";
    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: auditAction,
      description: `Faculty ${req.user.name} ${verb} achievement '${achievement.title}'.`,
      targetId: achievement._id.toString(),
      metadata: { remarks: achievement.reviewerRemarks },
    });

    return res.json(formatAchievement(updated));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Approve an achievement
// @route   PUT /api/achievements/:id/approve
// @access  Private (Faculty/Admin)
export const approveAchievement = (req, res) =>
  reviewAchievement(req, res, "APPROVED", "ACHIEVEMENT_APPROVED", "Approved by faculty verification.");

// @desc    Reject an achievement
// @route   PUT /api/achievements/:id/reject
// @access  Private (Faculty/Admin)
export const rejectAchievement = (req, res) =>
  reviewAchievement(req, res, "REJECTED", "ACHIEVEMENT_REJECTED", "Rejected by faculty review.");

// @desc    Delete an achievement
// @route   DELETE /api/achievements/:id
// @access  Private (Admin / Owner Student)
export const deleteAchievement = async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id);

    if (!achievement) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    if (
      achievement.student.toString() !== req.user._id.toString() &&
      req.user.role.toUpperCase() !== "ADMIN"
    ) {
      return res.status(403).json({ message: "Not authorized to delete this achievement" });
    }

    await achievement.deleteOne();

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: "ACHIEVEMENT_DELETED",
      description: `Achievement '${achievement.title}' deleted by ${req.user.name}.`,
      targetId: achievement._id.toString(),
    });

    return res.json({ message: "Achievement removed successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
