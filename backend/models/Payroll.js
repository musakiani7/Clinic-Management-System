const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String
  },
  email: {
    type: String
  },
  designation: {
    type: String
  },
  role: {
    type: String
  },
  payrollDate: {
    type: Date
  },
  payrollMonth: {
    type: String
  },
  salary: {
    type: Number,
    required: true
  },
  deduction: {
    type: Number,
    default: 0
  },
  totalSalary: {
    type: Number,
    required: true
  },
  paymentType: {
    type: String,
    enum: ['Bank Transfer', 'Cash', 'Cheque', 'Online Transfer'],
    default: 'Bank Transfer'
  },
  paymentTransfer: {
    type: String,
    enum: ['Bank Transfer', 'Cash', 'Cheque', 'Online Transfer'],
    default: 'Bank Transfer'
  },
  bankName: {
    type: String
  },
  accountNumber: {
    type: String
  },
  status: {
    type: String,
    enum: ['Pending', 'Processed', 'Completed', 'Cancelled'],
    default: 'Pending'
  },
  pdfReportUrl: {
    type: String
  },
  generatedBy: {
    type: String
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payroll', payrollSchema);
