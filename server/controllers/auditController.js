import AuditLog from "../models/AuditLog.js";
import { formatAuditLog } from "../utils/formatters.js";

// @desc    Get all audit logs
// @route   GET /api/audit-logs
// @access  Private (Admin)
export const getAuditLogs = async (req, res) => {
  try {
    const { action, startDate, endDate, limit } = req.query;
    const filter = {};

    if (action && action !== "all") {
      filter.action = action.toUpperCase();
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const maxRows = Math.min(Number(limit) || 200, 500);
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(maxRows);
    return res.json(logs.map(formatAuditLog));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create an audit log manually
// @route   POST /api/audit-logs
// @access  Private
export const createAuditLog = async (req, res) => {
  try {
    const { action, description, targetId, metadata } = req.body;

    const log = await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action,
      description,
      targetId: targetId || "",
      metadata: metadata || {},
    });

    return res.status(201).json(formatAuditLog(log));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
