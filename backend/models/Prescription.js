const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema(
  {
    prescriptionId: {
      type: String,
      required: true,
      unique: true
    },
    patientName: {
      type: String,
      required: true,
      trim: true
    },
    patientAge: {
      type: Number,
      min: 0,
      max: 150,
    },
    patientGender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    doctorName: {
      type: String,
      required: true,
      trim: true
    },
    visitDate: {
      type: Date,
      default: Date.now
    },
    diagnosis: {
      type: String,
      trim: true,
    },
    medications: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String,
      trim: true,
    },
    instructions: {
      type: String,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Cancelled'],
      default: 'Active'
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

// Indexes for better query performance
prescriptionSchema.index({ patientName: 1 });
prescriptionSchema.index({ doctorName: 1 });
prescriptionSchema.index({ visitDate: -1 });
prescriptionSchema.index({ status: 1 });

module.exports = mongoose.model('Prescription', prescriptionSchema, 'prescriptions');
