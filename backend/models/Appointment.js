const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentId: {
    type: String,
    unique: true,
    required: true
  },
  // Patient Information
  patientName: {
    type: String,
    trim: true
  },
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  // Doctor Information
  doctorName: {
    type: String,
    trim: true
  },
  doctorId: {
    type: String,
    trim: true
  },
  specialty: {
    type: String,
    trim: true
  },
  // Appointment Details
  date: {
    type: Date
  },
  appointmentDate: {
    type: Date
  },
  time: {
    type: String,
    trim: true
  },
  appointmentTime: {
    type: String,
    trim: true
  },
  reason: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'Pending'],
    default: 'Pending'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Indexes for faster queries
appointmentSchema.index({ patientName: 1 });
appointmentSchema.index({ doctorName: 1 });
appointmentSchema.index({ doctorId: 1 });
appointmentSchema.index({ date: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ email: 1 });
appointmentSchema.index({ phone: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
