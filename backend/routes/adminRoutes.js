const express = require("express");
const User = require("../models/User");
const Expense = require("../models/Expense");
const adminProtect = require("../middleware/adminMiddleware");

const router = express.Router();

// Get admin dashboard stats
router.get("/stats", adminProtect, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalExpenses = await Expense.countDocuments();

    const expenses = await Expense.find();

    const totalSpending = expenses.reduce(
      (acc, exp) => acc + Number(exp.amount),
      0
    );

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalExpenses,
        totalSpending
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all users
router.get("/users", adminProtect, async (req, res) => {
  try {
    const users = await User.find().select("-password -token");

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all expenses
router.get("/expenses", adminProtect, async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      expenses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete a user and all their expenses
router.delete("/users/:id", adminProtect, async (req, res) => {
  try {
    const userId = req.params.id;

    // Delete all expenses of this user
    await Expense.deleteMany({ user: userId });

    // Delete the user
    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "User and all associated expenses deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete a specific expense
router.delete("/expenses/:id", adminProtect, async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;