const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');

// Get all appointments with optional filters
router.get('/', appointmentController.getAppointments);

// Create new appointment
router.post('/', appointmentController.createAppointment);

// Get appointment statistics
router.get('/stats', appointmentController.getAppointmentStats);

// Get single appointment by ID
router.get('/:id', appointmentController.getAppointment);

// Update appointment
router.put('/:id', appointmentController.updateAppointment);

// Delete appointment
router.delete('/:id', appointmentController.deleteAppointment);

module.exports = router;
