const Patient = require('../models/Patient');

// Get all patients
const getPatients = async (req, res) => {
  try {
    console.log('📥 Fetching all patients');
    
    const { gender, bloodGroup, status, search } = req.query;
    
    // Build filter query
    let filter = {};
    if (gender) filter.gender = gender;
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const patients = await Patient.find(filter)
      .populate('assignedDoctor', 'name specialization')
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${patients.length} patients`);
    
    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    console.error('❌ Error fetching patients:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch patients', 
      error: error.message 
    });
  }
};

// Create new patient
const createPatient = async (req, res) => {
  try {
    console.log('📥 Received patient creation request:', req.body);
    
    const { patientId, name, age, gender, bloodGroup, phone, email, address, emergencyContact, medicalHistory, assignedDoctor } = req.body;

    // Validate required fields
    if (!name || !age || !gender || !phone) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields (name, age, gender, phone)' 
      });
    }

    // Use provided patient ID or generate one
    let finalPatientId = patientId;
    if (!finalPatientId) {
      const count = await Patient.countDocuments();
      finalPatientId = `PAT${String(count + 1).padStart(4, '0')}`;
    }

    // Check if patient ID already exists
    const existingPatient = await Patient.findOne({ patientId: finalPatientId });
    if (existingPatient) {
      console.log('❌ Patient ID already exists:', finalPatientId);
      return res.status(400).json({
        success: false,
        message: `Patient ID ${finalPatientId} already exists. Please use a different ID.`
      });
    }

    const patient = await Patient.create({
      patientId: finalPatientId,
      name,
      age,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      emergencyContact,
      medicalHistory,
      assignedDoctor,
    });

    console.log('✅ Patient created successfully:', patient._id);
    
    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: patient,
    });
  } catch (error) {
    console.error('❌ Error creating patient:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create patient', 
      error: error.message 
    });
  }
};

// Get single patient
const getPatient = async (req, res) => {
  try {
    console.log('📥 Fetching patient:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or patientId
    let patient;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      patient = await Patient.findById(req.params.id)
        .populate('assignedDoctor', 'name specialization consultationFee');
    } else {
      patient = await Patient.findOne({ patientId: req.params.id })
        .populate('assignedDoctor', 'name specialization consultationFee');
    }

    if (!patient) {
      console.log('❌ Patient not found');
      return res.status(404).json({ 
        success: false,
        message: 'Patient not found' 
      });
    }

    console.log('✅ Patient found:', patient.patientId);
    
    res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    console.error('❌ Error fetching patient:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch patient', 
      error: error.message 
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    console.log('📥 Updating patient:', req.params.id);
    console.log('Update data:', req.body);
    
    // Check if it's a MongoDB ObjectId or patientId
    let patient;
    let updateQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      patient = await Patient.findById(req.params.id);
      updateQuery = { _id: req.params.id };
    } else {
      patient = await Patient.findOne({ patientId: req.params.id });
      updateQuery = { patientId: req.params.id };
    }

    if (!patient) {
      console.log('❌ Patient not found');
      return res.status(404).json({ 
        success: false,
        message: 'Patient not found' 
      });
    }

    // Update fields
    const updatedPatient = await Patient.findOneAndUpdate(
      updateQuery,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedDoctor', 'name specialization');

    console.log('✅ Patient updated successfully:', updatedPatient.patientId);
    
    res.status(200).json({
      success: true,
      message: 'Patient updated successfully',
      data: updatedPatient,
    });
  } catch (error) {
    console.error('❌ Error updating patient:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update patient', 
      error: error.message 
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    console.log('📥 Deleting patient:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or patientId
    let patient;
    let deleteQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      patient = await Patient.findById(req.params.id);
      deleteQuery = { _id: req.params.id };
    } else {
      patient = await Patient.findOne({ patientId: req.params.id });
      deleteQuery = { patientId: req.params.id };
    }

    if (!patient) {
      console.log('❌ Patient not found');
      return res.status(404).json({ 
        success: false,
        message: 'Patient not found' 
      });
    }

    await Patient.findOneAndDelete(deleteQuery);

    console.log('✅ Patient deleted successfully');
    
    res.status(200).json({
      success: true,
      message: 'Patient deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting patient:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete patient', 
      error: error.message 
    });
  }
};

// Get patient statistics
const getPatientStats = async (req, res) => {
  try {
    console.log('📥 Fetching patient statistics');
    
    const totalPatients = await Patient.countDocuments({ status: 'Active' });
    
    const genderStats = await Patient.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: '$gender',
          count: { $sum: 1 }
        }
      }
    ]);

    const bloodGroupStats = await Patient.aggregate([
      { $match: { status: 'Active', bloodGroup: { $ne: '' } } },
      {
        $group: {
          _id: '$bloodGroup',
          count: { $sum: 1 }
        }
      }
    ]);

    const ageStats = await Patient.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: null,
          avgAge: { $avg: '$age' },
          minAge: { $min: '$age' },
          maxAge: { $max: '$age' }
        }
      }
    ]);

    console.log('✅ Statistics calculated successfully');
    
    res.status(200).json({
      success: true,
      data: {
        totalPatients,
        genderStats,
        bloodGroupStats,
        ageStats: ageStats[0] || { avgAge: 0, minAge: 0, maxAge: 0 },
      },
    });
  } catch (error) {
    console.error('❌ Error fetching statistics:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch statistics', 
      error: error.message 
    });
  }
};

module.exports = {
  getPatients,
  createPatient,
  getPatient,
  updatePatient,
  deletePatient,
  getPatientStats,
};
