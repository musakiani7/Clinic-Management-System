const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    unique: true,
    sparse: true
  },
  reportType: {
    type: String,
    required: true,
    enum: ['Patient Reports', 'Appointment Reports', 'Employee Reports', 'Financial Reports', 'User Logs', 'Payroll Reports', 'Custom Report']
  },
  reportName: {
    type: String,
    required: true,
    trim: true
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  generatedBy: {
    type: String,
    trim: true
  },
  filters: {
    type: Map,
    of: String
  },
  data: {
    type: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['Pending', 'Generated', 'Failed'],
    default: 'Pending'
  },
  fileUrl: {
    type: String,
    trim: true
  },
  fileFormat: {
    type: String,
    enum: ['PDF', 'CSV', 'Excel', 'JSON'],
    default: 'PDF'
  }
}, {
  timestamps: true
});

// Generate reportId before saving
reportSchema.pre('save', async function(next) {
  if (this.isNew && !this.reportId) {
    try {
      const count = await this.constructor.countDocuments();
      this.reportId = `RPT${String(count + 1).padStart(4, '0')}`;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Indexes for better query performance
reportSchema.index({ reportType: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ status: 1 });

module.exports = mongoose.model('Report', reportSchema);
