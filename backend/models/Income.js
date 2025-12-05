const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema(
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
incomeSchema.index({ date: -1 });
incomeSchema.index({ head: 1 });

const Income = mongoose.model('Income', incomeSchema, 'financial_income');

module.exports = Income;
