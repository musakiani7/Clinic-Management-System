const express = require('express');
const router = express.Router();
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
  getServiceStats
} = require('../controllers/serviceController');

// GET /api/services/stats - Get service statistics
router.get('/stats', getServiceStats);

// GET /api/services - Get all services
// POST /api/services - Create new service
router.route('/')
  .get(getServices)
  .post(createService);

// GET /api/services/:id - Get single service
// PUT /api/services/:id - Update service
// DELETE /api/services/:id - Delete service
router.route('/:id')
  .get(getService)
  .put(updateService)
  .delete(deleteService);

module.exports = router;
