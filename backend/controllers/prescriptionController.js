const Prescription = require('../models/Prescription');

// Get all prescriptions
const getPrescriptions = async (req, res) => {
  try {
    console.log('📥 Fetching all prescriptions...');
    
    const { status, doctorName, startDate, endDate, search } = req.query;
    
    // Build query
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (doctorName) {
      query.doctorName = { $regex: doctorName, $options: 'i' };
    }
    
    if (startDate || endDate) {
      query.visitDate = {};
      if (startDate) query.visitDate.$gte = new Date(startDate);
      if (endDate) query.visitDate.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { patientName: { $regex: search, $options: 'i' } },
        { prescriptionId: { $regex: search, $options: 'i' } },
        { doctorName: { $regex: search, $options: 'i' } },
        { diagnosis: { $regex: search, $options: 'i' } },
      ];
    }
    
    const prescriptions = await Prescription.find(query).sort({ createdAt: -1 });
    
    console.log('✅ Prescriptions fetched successfully:', prescriptions.length);
    
    res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    console.error('❌ Error fetching prescriptions:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch prescriptions', 
      error: error.message 
    });
  }
};

// Create new prescription
exports.createPrescription = async (req, res) => {
  try {
    console.log('📥 Creating new prescription...');
    console.log('Request body:', req.body);

    const { patientName, doctorName, medications } = req.body;

    // Validate required fields
    if (!patientName || !doctorName || !medications) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: patientName, doctorName, medications' 
      });
    }

    // Generate prescription ID
    const count = await Prescription.countDocuments();
    const prescriptionId = `RX${String(count + 1).padStart(4, '0')}`;

    const prescription = await Prescription.create({
      prescriptionId,
      patientName,
      patientAge: req.body.patientAge,
      patientGender: req.body.patientGender,
      doctorName,
      visitDate: req.body.visitDate || Date.now(),
      diagnosis: req.body.diagnosis,
      medications,
      dosage: req.body.dosage,
      instructions: req.body.instructions,
      duration: req.body.duration,
      status: req.body.status || 'Active',
      notes: req.body.notes,
    });

    console.log('✅ Prescription created successfully:', prescription._id);
    
    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription,
    });
  } catch (error) {
    console.error('❌ Error creating prescription:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create prescription', 
      error: error.message 
    });
  }
};

// Get single prescription
const getPrescription = async (req, res) => {
  try {
    console.log('📥 Fetching prescription:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or prescriptionId
    let prescription;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      prescription = await Prescription.findById(req.params.id);
    } else {
      prescription = await Prescription.findOne({ prescriptionId: req.params.id });
    }

    if (!prescription) {
      console.log('❌ Prescription not found');
      return res.status(404).json({ 
        success: false,
        message: 'Prescription not found' 
      });
    }

    console.log('✅ Prescription found:', prescription.prescriptionId);
    
    res.status(200).json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    console.error('❌ Error fetching prescription:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch prescription', 
      error: error.message 
    });
  }
};

// Update prescription
const updatePrescription = async (req, res) => {
  try {
    console.log('📥 Updating prescription:', req.params.id);
    console.log('Update data:', req.body);
    
    // Check if it's a MongoDB ObjectId or prescriptionId
    let prescription;
    let updateQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      prescription = await Prescription.findById(req.params.id);
      updateQuery = { _id: req.params.id };
    } else {
      prescription = await Prescription.findOne({ prescriptionId: req.params.id });
      updateQuery = { prescriptionId: req.params.id };
    }

    if (!prescription) {
      console.log('❌ Prescription not found');
      return res.status(404).json({ 
        success: false,
        message: 'Prescription not found' 
      });
    }

    // Update fields
    const updatedPrescription = await Prescription.findOneAndUpdate(
      updateQuery,
      req.body,
      { new: true, runValidators: true }
    );

    console.log('✅ Prescription updated successfully:', updatedPrescription.prescriptionId);
    
    res.status(200).json({
      success: true,
      message: 'Prescription updated successfully',
      data: updatedPrescription,
    });
  } catch (error) {
    console.error('❌ Error updating prescription:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update prescription', 
      error: error.message 
    });
  }
};

// Delete prescription
const deletePrescription = async (req, res) => {
  try {
    console.log('📥 Deleting prescription:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or prescriptionId
    let prescription;
    let deleteQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      prescription = await Prescription.findById(req.params.id);
      deleteQuery = { _id: req.params.id };
    } else {
      prescription = await Prescription.findOne({ prescriptionId: req.params.id });
      deleteQuery = { prescriptionId: req.params.id };
    }

    if (!prescription) {
      console.log('❌ Prescription not found');
      return res.status(404).json({ 
        success: false,
        message: 'Prescription not found' 
      });
    }

    await Prescription.findOneAndDelete(deleteQuery);

    console.log('✅ Prescription deleted successfully');
    
    res.status(200).json({
      success: true,
      message: 'Prescription deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting prescription:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete prescription', 
      error: error.message 
    });
  }
};

// Get prescription statistics
const getPrescriptionStats = async (req, res) => {
  try {
    console.log('📥 Fetching prescription statistics...');

    const totalPrescriptions = await Prescription.countDocuments();
    
    // Status distribution
    const statusStats = await Prescription.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Doctor-wise prescription count
    const doctorStats = await Prescription.aggregate([
      {
        $group: {
          _id: '$doctorName',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Monthly prescription count
    const monthlyStats = await Prescription.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$visitDate' },
            month: { $month: '$visitDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    console.log('✅ Prescription statistics fetched successfully');

    res.status(200).json({
      success: true,
      data: {
        totalPrescriptions,
        statusStats,
        doctorStats,
        monthlyStats,
      },
    });
  } catch (error) {
    console.error('❌ Error fetching prescription statistics:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch prescription statistics', 
      error: error.message 
    });
  }
};

module.exports = {
  getPrescriptions,
  createPrescription: exports.createPrescription,
  getPrescription,
  updatePrescription,
  deletePrescription,
  getPrescriptionStats,
};
