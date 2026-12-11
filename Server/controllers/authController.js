
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  studentId: user.studentId || "",
  role: user.role,
  department: user.department || "",
  year: user.year || "",
  isActive: user.isActive
});

// REGISTER

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password, studentId, department, year } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill all required fields."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      studentId: studentId?.trim(),
      department: department?.trim() || "",
      year: year?.trim() || "",
      role: "student",
      isActive: true
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed."
    });
  }
};


// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!user || user.isActive === false) {
      return res.status(401).json({ message: "Invalid credentials or inactive account." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed." });
  }
};


// GET CURRENT USER
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      user: formatUser(req.user)
    });
  } catch (error) {
    console.error("Get user error:", error);
    return res.status(500).json({ message: "Could not retrieve profile." });
  }
};


// UPDATE PROFILE
const updateProfile = async (req, res) => {
  try {
    const { name, email, department, year } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id }
    });

    if (existingUser) {
      return res.status(409).json({ message: "Email is already in use." });
    }

    const user = await User.findById(req.user._id);

    if (!user || user.isActive === false) {
      return res.status(404).json({ message: "User not found." });
    }

    user.name = name.trim();
    user.email = normalizedEmail;
    user.department = department?.trim() || "";
    user.year = year?.trim() || "";

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: formatUser(user)
    });

  } catch (error) {
    console.error("Profile update error:", error);
    return res.status(500).json({ message: "Could not update profile." });
  }
};


// CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both passwords are required." });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must contain at least 8 characters." });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully."
    });

  } catch (error) {
    console.error("Password change error:", error);
    return res.status(500).json({ message: "Could not change password." });
  }
};


module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
};
