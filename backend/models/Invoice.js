const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true
    },
    patientName: {
      type: String,
      required: true,
      trim: true
    },
    patientEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    patientPhone: {
      type: String,
      trim: true,
    },
    doctorName: {
      type: String,
      trim: true,
    },
    visitDate: {
      type: Date,
      required: true
    },
    visitTime: {
      type: String,
      trim: true,
    },
    diseases: {
      type: String,
      trim: true,
    },
    purposeOfVisit: {
      type: String,
      trim: true,
    },
    services: [{
      serviceName: String,
      price: Number,
      quantity: Number,
      discount: Number,
      total: Number
    }],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Cancelled'],
      default: 'Pending'
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'Insurance', 'Online'],
    },
    pendingAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total amount before saving
invoiceSchema.pre('save', function (next) {
  this.totalAmount = this.subtotal - (this.discount || 0) + (this.tax || 0);
  next();
});

// Calculate total amount before updating
invoiceSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update.$set) {
    const subtotal = update.$set.subtotal || 0;
    const discount = update.$set.discount || 0;
    const tax = update.$set.tax || 0;
    update.$set.totalAmount = subtotal - discount + tax;
  }
  next();
});

// Indexes for better query performance
invoiceSchema.index({ patientName: 1 });
invoiceSchema.index({ visitDate: -1 });
invoiceSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema, 'invoices');
