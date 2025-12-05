const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    head: {
      type: String,
      required: [true, 'Head is required'],
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    invoiceNumber: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    document: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
expenseSchema.index({ date: -1 });
expenseSchema.index({ head: 1 });

const Expense = mongoose.model('Expense', expenseSchema, 'financial_expense');

module.exports = Expense;
