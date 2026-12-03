import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { formatUser } from "../utils/formatters.js";

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
export const getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role.toUpperCase();
    }
    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.json(users.map((u) => formatUser(u)));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private (Admin)
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(formatUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new user by Admin
// @route   POST /api/users
// @access  Private (Admin)
export const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      rollNumber,
      rollNo,
      branch,
      department,
      designation,
      graduationYear,
      year,
      phone,
      mobileNo,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    const resolvedBranch = branch || department || "";

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: password || "Password123!",
      role: (role || "STUDENT").toUpperCase(),
      rollNumber: rollNumber || rollNo || "",
      branch: resolvedBranch,
      department: department || resolvedBranch,
      designation: designation || "",
      graduationYear: graduationYear || year || "",
      phone: phone || mobileNo || "",
    });

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: "USER_REGISTERED",
      description: `Admin created user account ${user.name} (${user.role}).`,
      targetId: user._id.toString(),
    });

    return res.status(201).json(formatUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin or Self)
export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (
      req.user.role.toUpperCase() !== "ADMIN" &&
      req.user._id.toString() !== user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to update this profile" });
    }

    user.name = req.body.name || user.name;
    if (req.body.branch !== undefined) user.branch = req.body.branch;
    if (req.body.department !== undefined) {
      user.department = req.body.department;
      if (req.body.branch === undefined) user.branch = req.body.department;
    }
    if (req.body.designation !== undefined) user.designation = req.body.designation;
    if (req.body.rollNumber !== undefined || req.body.rollNo !== undefined) {
      user.rollNumber = req.body.rollNumber ?? req.body.rollNo;
    }
    if (req.body.graduationYear !== undefined || req.body.year !== undefined) {
      user.graduationYear = req.body.graduationYear ?? req.body.year;
    }
    if (req.body.phone !== undefined || req.body.mobileNo !== undefined) {
      user.phone = req.body.phone ?? req.body.mobileNo;
    }
    if (req.body.profilePicture !== undefined || req.body.photoURL !== undefined) {
      user.profilePicture = req.body.profilePicture ?? req.body.photoURL;
    }

    if (req.user.role.toUpperCase() === "ADMIN" && req.body.role) {
      user.role = req.body.role.toUpperCase();
    }

    const updatedUser = await user.save();

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: "PROFILE_UPDATED",
      description: `Profile for ${updatedUser.name} updated.`,
      targetId: updatedUser._id.toString(),
    });

    return res.json(formatUser(updatedUser));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.deleteOne();

    await AuditLog.create({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      action: "USER_DELETED",
      description: `Admin deleted user account ${user.name} (${user.email}).`,
      targetId: user._id.toString(),
    });

    return res.json({ message: "User removed successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
