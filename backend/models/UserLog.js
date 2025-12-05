const mongoose = require('mongoose');

const userLogSchema = new mongoose.Schema({
  logId: {
    type: String,
    unique: true,
    sparse: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  role: {
    type: String,
    required: true,
    trim: true
  },
  action: {
    type: String,
    required: true,
    enum: ['login', 'logout', 'create', 'update', 'delete', 'view', 'export'],
    default: 'login'
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  browser: {
    type: String,
    trim: true
  },
  device: {
    type: String,
    trim: true
  },
  os: {
    type: String,
    trim: true
  },
  location: {
    country: String,
    city: String,
    timezone: String
  },
  status: {
    type: String,
    enum: ['success', 'failed'],
    default: 'success'
  },
  errorMessage: {
    type: String,
    trim: true
  },
  sessionDuration: {
    type: Number // in seconds
  }
}, {
  timestamps: true
});

// Generate logId before saving
userLogSchema.pre('save', async function(next) {
  if (this.isNew && !this.logId) {
    try {
      const count = await this.constructor.countDocuments();
      this.logId = `LOG${String(count + 1).padStart(6, '0')}`;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Indexes for better query performance
userLogSchema.index({ email: 1 });
userLogSchema.index({ userId: 1 });
userLogSchema.index({ action: 1 });
userLogSchema.index({ createdAt: -1 });
userLogSchema.index({ status: 1 });

module.exports = mongoose.model('UserLog', userLogSchema);
