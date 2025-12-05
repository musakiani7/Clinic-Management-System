const express = require('express');
const router = express.Router();
const {
  getPatients,
  createPatient,
  getPatient,
  updatePatient,
  deletePatient,
  getPatientStats,
} = require('../controllers/patientController');

// Patient routes
router.get('/', getPatients);
router.post('/', createPatient);
router.get('/stats', getPatientStats);
router.get('/:id', getPatient);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;
