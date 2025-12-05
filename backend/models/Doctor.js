const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  doctorId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    enum: [
      'General Physician',
      'Cardiologist',
      'Pediatrician',
      'Dermatologist',
      'Orthopedic',
      'Neurologist',
      'ENT Specialist',
      'Gynecologist',
      'Dentist',
      'Ophthalmologist',
      'Psychiatrist',
      'Surgeon',
      'Other'
    ],
  },
  qualification: {
    type: String,
    required: [true, 'Qualification is required'],
    trim: true,
  },
  experience: {
    type: Number,
    default: 0,
    min: [0, 'Experience cannot be negative'],
  },
  consultationFee: {
    type: Number,
    required: [true, 'Consultation fee is required'],
    min: [0, 'Consultation fee cannot be negative'],
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    trim: true,
    select: false, // Don't return password by default in queries
  },
  address: {
    type: String,
    trim: true,
  },
  schedule: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Leave'],
    default: 'Active',
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0,
  },
  patientsServed: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
  collection: 'doctors'
});

// Indexes for faster queries
doctorSchema.index({ name: 1 });
doctorSchema.index({ specialization: 1 });
doctorSchema.index({ email: 1 });

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;
