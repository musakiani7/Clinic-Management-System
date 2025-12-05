const Settings = require('../models/Settings');

// Get settings
const getSettings = async (req, res) => {
  try {
    console.log('📥 Fetching settings...');
    
    // Get the first settings document (there should only be one)
    let settings = await Settings.findOne();
    
    // If no settings exist, create default settings
    if (!settings) {
      console.log('⚠️ No settings found, creating default settings...');
      settings = await Settings.create({
        hospitalName: 'MediCare Clinic',
        phoneNumber: '+1-234-567-8900',
        address: '123 Healthcare Ave, Medical District, City 12345',
        email: 'contact@medicare.com',
        hospitalCode: 'MC001',
        language: 'English',
        timezone: 'UTC',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '12 Hour',
        currency: 'USD',
        currencySymbol: '$',
        creditLimit: 0,
        doctorRestrictionMode: 'None',
        emailNotifications: true,
        appointmentReminders: true,
        superadminVisibility: true,
      });
    }
    
    console.log('✅ Settings fetched successfully');
    
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('❌ Error fetching settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch settings', 
      error: error.message 
    });
  }
};

// Update settings
const updateSettings = async (req, res) => {
  try {
    console.log('📥 Updating settings...');
    console.log('Update data:', req.body);
    
    // Get the first settings document
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create new settings if none exist
      settings = await Settings.create(req.body);
      console.log('✅ Settings created successfully');
    } else {
      // Update existing settings
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        req.body,
        { new: true, runValidators: true }
      );
      console.log('✅ Settings updated successfully');
    }
    
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: settings,
    });
  } catch (error) {
    console.error('❌ Error updating settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update settings', 
      error: error.message 
    });
  }
};

// Reset settings to default
const resetSettings = async (req, res) => {
  try {
    console.log('📥 Resetting settings to default...');
    
    const defaultSettings = {
      hospitalName: 'MediCare Clinic',
      phoneNumber: '+1-234-567-8900',
      address: '123 Healthcare Ave, Medical District, City 12345',
      email: 'contact@medicare.com',
      hospitalCode: 'MC001',
      language: 'English',
      timezone: 'UTC',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12 Hour',
      currency: 'USD',
      currencySymbol: '$',
      creditLimit: 0,
      doctorRestrictionMode: 'None',
      emailNotifications: true,
      appointmentReminders: true,
      superadminVisibility: true,
    };
    
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create(defaultSettings);
    } else {
      settings = await Settings.findByIdAndUpdate(
        settings._id,
        defaultSettings,
        { new: true, runValidators: true }
      );
    }
    
    console.log('✅ Settings reset to default successfully');
    
    res.status(200).json({
      success: true,
      message: 'Settings reset to default successfully',
      data: settings,
    });
  } catch (error) {
    console.error('❌ Error resetting settings:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to reset settings', 
      error: error.message 
    });
  }
};

// Upload profile picture
const uploadProfilePicture = async (req, res) => {
  try {
    console.log('📥 Uploading profile picture...');
    
    if (!req.body.profilePicture) {
      return res.status(400).json({ 
        success: false,
        message: 'No profile picture data provided' 
      });
    }
    
    // Get the first settings document
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create new settings if none exist
      settings = await Settings.create({
        hospitalName: 'MediCare Clinic',
        phoneNumber: '+1-234-567-8900',
        address: '123 Healthcare Ave, Medical District, City 12345',
        email: 'contact@medicare.com',
        hospitalCode: 'MC001',
        profilePicture: req.body.profilePicture,
      });
    } else {
      // Update existing settings with profile picture
      settings.profilePicture = req.body.profilePicture;
      await settings.save();
    }
    
    console.log('✅ Profile picture uploaded successfully');
    
    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: settings,
    });
  } catch (error) {
    console.error('❌ Error uploading profile picture:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to upload profile picture', 
      error: error.message 
    });
  }
};

// Remove profile picture
const removeProfilePicture = async (req, res) => {
  try {
    console.log('📥 Removing profile picture...');
    
    // Get the first settings document
    let settings = await Settings.findOne();
    
    if (!settings) {
      return res.status(404).json({ 
        success: false,
        message: 'Settings not found' 
      });
    }
    
    // Remove profile picture
    settings.profilePicture = null;
    await settings.save();
    
    console.log('✅ Profile picture removed successfully');
    
    res.status(200).json({
      success: true,
      message: 'Profile picture removed successfully',
      data: settings,
    });
  } catch (error) {
    console.error('❌ Error removing profile picture:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to remove profile picture', 
      error: error.message 
    });
  }
};

// Change admin password
const changePassword = async (req, res) => {
  try {
    console.log('🔐 Changing admin password...');
    
    const { currentPassword, newPassword, adminEmail } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false,
        message: 'Current password and new password are required' 
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters long' 
      });
    }
    
    // Get the first settings document
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create new settings with default password
      settings = await Settings.create({
        hospitalName: 'MediCare Clinic',
        phoneNumber: '+1-234-567-8900',
        address: '123 Healthcare Ave, Medical District, City 12345',
        email: 'contact@medicare.com',
        hospitalCode: 'MC001',
        adminPassword: 'admin123',
        adminEmail: adminEmail || 'admin@medicore.com',
      });
    }
    
    // Verify current password
    if (settings.adminPassword !== currentPassword) {
      return res.status(401).json({ 
        success: false,
        message: 'Current password is incorrect' 
      });
    }
    
    // Update password
    settings.adminPassword = newPassword;
    if (adminEmail) {
      settings.adminEmail = adminEmail;
    }
    await settings.save();
    
    console.log('✅ Admin password changed successfully');
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: {
        adminEmail: settings.adminEmail,
      },
    });
  } catch (error) {
    console.error('❌ Error changing password:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to change password', 
      error: error.message 
    });
  }
};

// Verify admin credentials
const verifyCredentials = async (req, res) => {
  try {
    console.log('🔍 Verifying admin credentials...');
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }
    
    // Get the first settings document
    let settings = await Settings.findOne();
    
    if (!settings) {
      // Create default settings
      settings = await Settings.create({
        hospitalName: 'MediCare Clinic',
        phoneNumber: '+1-234-567-8900',
        address: '123 Healthcare Ave, Medical District, City 12345',
        email: 'contact@medicare.com',
        hospitalCode: 'MC001',
        adminPassword: 'admin123',
        adminEmail: 'admin@medicore.com',
      });
    }
    
    // Verify credentials
    const adminEmail = settings.adminEmail || 'admin@medicore.com';
    const adminPassword = settings.adminPassword || 'admin123';
    
    if (email === adminEmail && password === adminPassword) {
      console.log('✅ Credentials verified successfully');
      res.status(200).json({
        success: true,
        message: 'Credentials verified',
        data: {
          email: adminEmail,
        },
      });
    } else {
      console.log('❌ Invalid credentials');
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }
  } catch (error) {
    console.error('❌ Error verifying credentials:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to verify credentials', 
      error: error.message 
    });
  }
};

module.exports = {
  getSettings,
  updateSettings,
  resetSettings,
  uploadProfilePicture,
  removeProfilePicture,
  changePassword,
  verifyCredentials,
};
