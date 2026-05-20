const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    const token = jwt.sign(
  { id: user._id },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

user.token = token;
await user.save();

   res.status(201).json({
  success: true,
  message: "User registered successfully",
  token,
  data: {
    id: user._id,
    name: user.name,
    email: user.email,
    monthlyBudget: user.monthlyBudget,
    monthlyIncome: user.monthlyIncome
  }
});
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
  { id: user._id },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

user.token = token;
await user.save();

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
  id: user._id,
  name: user.name,
  email: user.email,
  monthlyBudget: user.monthlyBudget,
  monthlyIncome: user.monthlyIncome
}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Admin Login
// Admin Login
router.post("/admin-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials"
      });
    }

    const adminToken = jwt.sign(
      { role: "admin", email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token: adminToken,
      admin: { email, role: "admin" }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get logged-in user profile
router.get("/me", protect, async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

// Update monthly budget and income
router.put("/budget", protect, async (req, res) => {
  try {
    const { monthlyBudget, monthlyIncome } = req.body;
    const updateFields = {};

    if (monthlyBudget !== undefined) {
      if (monthlyBudget < 0) {
        return res.status(400).json({
          success: false,
          message: "Monthly budget must be a positive number"
        });
      }
      updateFields.monthlyBudget = monthlyBudget;
    }

    if (monthlyIncome !== undefined) {
      if (monthlyIncome < 0) {
        return res.status(400).json({
          success: false,
          message: "Monthly income must be a positive number"
        });
      }
      updateFields.monthlyIncome = monthlyIncome;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateFields,
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Financial profile updated successfully",
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;