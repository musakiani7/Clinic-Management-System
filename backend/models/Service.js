const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  serviceId: {
    type: String,
    unique: true,
    sparse: true
  },
  serviceName: {
    type: String,
    required: true,
    trim: true
  },
  tax: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  serviceModel: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  }
}, {
  timestamps: true
});

// Generate serviceId before saving
serviceSchema.pre('save', async function(next) {
  if (this.isNew && !this.serviceId) {
    try {
      const count = await this.constructor.countDocuments();
      this.serviceId = `SRV${String(count + 1).padStart(4, '0')}`;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Indexes for better query performance
serviceSchema.index({ serviceName: 1 });
serviceSchema.index({ status: 1 });

module.exports = mongoose.model('Service', serviceSchema);
