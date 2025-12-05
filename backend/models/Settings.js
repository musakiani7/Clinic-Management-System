const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    hospitalCode: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    language: {
      type: String,
      enum: ['English', 'Spanish', 'French', 'German'],
      default: 'English',
    },
    timezone: {
      type: String,
      enum: ['UTC', 'EST', 'PST', 'GMT'],
      default: 'UTC',
    },
    dateFormat: {
      type: String,
      enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
      default: 'DD/MM/YYYY',
    },
    timeFormat: {
      type: String,
      enum: ['12 Hour', '24 Hour'],
      default: '12 Hour',
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP', 'INR'],
      default: 'USD',
    },
    currencySymbol: {
      type: String,
      default: '$',
    },
    creditLimit: {
      type: Number,
      min: 0,
    },
    doctorRestrictionMode: {
      type: String,
      enum: ['None', 'Partial', 'Full'],
      default: 'None',
    },
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    appointmentReminders: {
      type: Boolean,
      default: true,
    },
    superadminVisibility: {
      type: Boolean,
      default: true,
    },
    logo: {
      type: String,
    },
    favicon: {
      type: String,
    },
    profilePicture: {
      type: String,
    },
    adminPassword: {
      type: String,
      default: 'admin123',
    },
    adminEmail: {
      type: String,
      default: 'admin@medicore.com',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Settings', settingsSchema, 'settings');
