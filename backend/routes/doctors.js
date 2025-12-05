const express = require('express');
const router = express.Router();
const {
  getDoctors,
  createDoctor,
  getDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorStats,
  doctorLogin,
} = require('../controllers/doctorController');

// Doctor routes
router.get('/', getDoctors);
router.post('/', createDoctor);
router.post('/login', doctorLogin); // Doctor login route
router.get('/stats', getDoctorStats);
router.get('/:id', getDoctor);
router.put('/:id', updateDoctor);
router.delete('/:id', deleteDoctor);

module.exports = router;
