const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// Receive contact form submissions
router.post('/', contactController.createContactMessage);

module.exports = router;


