const express = require('express');
const router = express.Router();
const {
  getSettings,
  updateSettings,
  resetSettings,
  uploadProfilePicture,
  removeProfilePicture,
  changePassword,
  verifyCredentials,
} = require('../controllers/settingsController');

// GET settings
router.get('/', getSettings);

// PUT update settings
router.put('/', updateSettings);

// POST reset settings to default
router.post('/reset', resetSettings);

// POST upload profile picture
router.post('/profile-picture', uploadProfilePicture);

// DELETE remove profile picture
router.delete('/profile-picture', removeProfilePicture);

// POST change admin password
router.post('/change-password', changePassword);

// POST verify admin credentials
router.post('/verify-credentials', verifyCredentials);

module.exports = router;
