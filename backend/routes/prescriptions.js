const express = require('express');
const router = express.Router();
const {
  getPrescriptions,
  createPrescription,
  getPrescription,
  updatePrescription,
  deletePrescription,
  getPrescriptionStats,
} = require('../controllers/prescriptionController');

// GET all prescriptions
router.get('/', getPrescriptions);

// POST create new prescription
router.post('/', createPrescription);

// GET prescription statistics
router.get('/stats', getPrescriptionStats);

// GET single prescription
router.get('/:id', getPrescription);

// PUT update prescription
router.put('/:id', updatePrescription);

// DELETE prescription
router.delete('/:id', deletePrescription);

module.exports = router;
