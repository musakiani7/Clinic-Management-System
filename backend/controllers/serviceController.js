const Service = require('../models/Service');

// @desc    Get all services
// @route   GET /api/services
// @access  Private
exports.getServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Error fetching services', error: error.message });
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Private
exports.getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    res.json(service);
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ message: 'Error fetching service', error: error.message });
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private
exports.createService = async (req, res) => {
  try {
    const { serviceName, tax, price, description, serviceModel } = req.body;

    // Validation
    if (!serviceName || !price) {
      return res.status(400).json({ message: 'Service name and price are required' });
    }

    // Check if service already exists
    const existingService = await Service.findOne({ 
      serviceName: { $regex: new RegExp(`^${serviceName}$`, 'i') } 
    });

    if (existingService) {
      return res.status(400).json({ message: 'Service with this name already exists' });
    }

    const service = await Service.create({
      serviceName,
      tax: tax || 0,
      price,
      description,
      serviceModel
    });

    res.status(201).json(service);
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ message: 'Error creating service', error: error.message });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private
exports.updateService = async (req, res) => {
  try {
    const { serviceName, tax, price, description, serviceModel, status } = req.body;

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if new service name already exists (excluding current service)
    if (serviceName && serviceName !== service.serviceName) {
      const existingService = await Service.findOne({
        serviceName: { $regex: new RegExp(`^${serviceName}$`, 'i') },
        _id: { $ne: req.params.id }
      });

      if (existingService) {
        return res.status(400).json({ message: 'Service with this name already exists' });
      }
    }

    // Update fields
    service.serviceName = serviceName || service.serviceName;
    service.tax = tax !== undefined ? tax : service.tax;
    service.price = price || service.price;
    service.description = description !== undefined ? description : service.description;
    service.serviceModel = serviceModel !== undefined ? serviceModel : service.serviceModel;
    service.status = status || service.status;

    const updatedService = await service.save();
    res.json(updatedService);
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ message: 'Error updating service', error: error.message });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await service.deleteOne();
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ message: 'Error deleting service', error: error.message });
  }
};

// @desc    Get service statistics
// @route   GET /api/services/stats
// @access  Private
exports.getServiceStats = async (req, res) => {
  try {
    const totalServices = await Service.countDocuments();
    const activeServices = await Service.countDocuments({ status: 'Active' });
    const inactiveServices = await Service.countDocuments({ status: 'Inactive' });

    // Calculate average price
    const avgPriceResult = await Service.aggregate([
      { $group: { _id: null, avgPrice: { $avg: '$price' } } }
    ]);
    const avgPrice = avgPriceResult.length > 0 ? avgPriceResult[0].avgPrice : 0;

    res.json({
      totalServices,
      activeServices,
      inactiveServices,
      avgPrice: Math.round(avgPrice * 100) / 100
    });
  } catch (error) {
    console.error('Error fetching service stats:', error);
    res.status(500).json({ message: 'Error fetching service statistics', error: error.message });
  }
};
