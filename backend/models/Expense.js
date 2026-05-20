const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    amount: {
  type: Number,
  required: true,
  min: 1
},

    category: {
      type: String,
      required: true,
      enum: [
  "Food",
  "Transportation",
  "Housing",
  "Electricity",
  "Water Bill",
  "Entertainment",
  "Education",
  "Fitness",
  "Shopping",
  "Healthcare",
  "Other"
]
    },

    date: {
      type: Date,
      default: Date.now
    },

    note: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Expense", expenseSchema);