const express = require("express");
const Expense = require("../models/Expense");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Add new expense
router.post("/", protect, async (req, res) => {
  try {

    if (req.body.amount <= 0) {
  return res.status(400).json({
    success: false,
    message: "Expense amount must be greater than 0"
  });
}
    const expense = await Expense.create({
      user: req.user._id,
      title: req.body.title,
      amount: req.body.amount,
      category: req.body.category,
      date: req.body.date,
      note: req.body.note
    });

    res.status(201).json({
      success: true,
      message: "Expense added successfully",
      data: expense
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get logged-in user's expenses
router.get("/", protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update expense
router.put("/:id", protect, async (req, res) => {
  try {

    if (req.body.amount !== undefined && req.body.amount <= 0) {
  return res.status(400).json({
    success: false,
    message: "Expense amount must be greater than 0"
  });
}
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id }, // only own expense
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      data: expense
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete expense
router.delete("/:id", protect, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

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