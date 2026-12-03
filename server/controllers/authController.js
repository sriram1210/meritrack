import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import generateToken from "../utils/generateToken.js";
import { formatUser } from "../utils/formatters.js";

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      rollNumber,
      rollNo,
      branch,
      graduationYear,
      year,
      phone,
      mobileNo,
      department,
      designation,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    const userRole = (role || "STUDENT").toUpperCase();
    const resolvedBranch = branch || department || "";

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: userRole,
      rollNumber: rollNumber || rollNo || "",
      branch: resolvedBranch,
      graduationYear: graduationYear || year || "",
      phone: phone || mobileNo || "",
      department: department || resolvedBranch,
      designation: designation || "",
    });

    await AuditLog.create({
      user: user._id,
      userName: user.name,
      userRole: user.role,
      action: "USER_REGISTERED",
      description: `New user ${user.name} (${user.role}) registered.`,
      targetId: user._id.toString(),
    });

    return res.status(201).json(formatUser(user, generateToken(user._id)));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (user && (await user.matchPassword(password))) {
      await AuditLog.create({
        user: user._id,
        userName: user.name,
        userRole: user.role,
        action: "USER_LOGIN",
        description: `User ${user.name} (${user.role}) logged in successfully.`,
        targetId: user._id.toString(),
      });

      return res.json(formatUser(user, generateToken(user._id)));
    }

    return res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(formatUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Update logged-in user's profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const {
      name,
      branch,
      department,
      designation,
      rollNumber,
      rollNo,
      graduationYear,
      year,
      phone,
      mobileNo,
      profilePicture,
      photoURL,
    } = req.body;

    if (name !== undefined) user.name = name;
    if (branch !== undefined) user.branch = branch;
    if (department !== undefined) {
      user.department = department;
      if (branch === undefined) user.branch = department;
    }
    if (designation !== undefined) user.designation = designation;
    if (rollNumber !== undefined || rollNo !== undefined) {
      user.rollNumber = rollNumber ?? rollNo;
    }
    if (graduationYear !== undefined || year !== undefined) {
      user.graduationYear = graduationYear ?? year;
    }
    if (phone !== undefined || mobileNo !== undefined) {
      user.phone = phone ?? mobileNo;
    }
    if (profilePicture !== undefined || photoURL !== undefined) {
      user.profilePicture = profilePicture ?? photoURL;
    }

    const updatedUser = await user.save();

    await AuditLog.create({
      user: user._id,
      userName: updatedUser.name,
      userRole: updatedUser.role,
      action: "PROFILE_UPDATED",
      description: `User ${updatedUser.name} updated their profile.`,
      targetId: updatedUser._id.toString(),
    });

    return res.json(formatUser(updatedUser));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// @desc    Change logged-in user's password
// @route   PUT /api/auth/password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      user: user._id,
      userName: user.name,
      userRole: user.role,
      action: "PASSWORD_CHANGED",
      description: `User ${user.name} changed their password.`,
      targetId: user._id.toString(),
    });

    return res.json({ message: "Password updated successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
