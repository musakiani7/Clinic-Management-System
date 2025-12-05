const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');

// Get all doctors
const getDoctors = async (req, res) => {
  try {
    console.log('📥 Fetching all doctors');
    
    const { specialization, status, search } = req.query;
    
    // Build filter query
    let filter = {};
    if (specialization) filter.specialization = specialization;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { doctorId: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const doctors = await Doctor.find(filter).sort({ createdAt: -1 });
    
    console.log(`✅ Found ${doctors.length} doctors`);
    
    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    console.error('❌ Error fetching doctors:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch doctors', 
      error: error.message 
    });
  }
};

// Create new doctor
const createDoctor = async (req, res) => {
  try {
    console.log('📥 Received doctor creation request:', req.body);
    
    const { doctorId, name, specialization, qualification, experience, consultationFee, phone, email, address, schedule } = req.body;

    // Validate required fields
    if (!name || !specialization || !qualification || !consultationFee) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields (name, specialization, qualification, consultationFee)' 
      });
    }

    // Use provided doctor ID or generate one
    let finalDoctorId = doctorId;
    if (!finalDoctorId) {
      const count = await Doctor.countDocuments();
      finalDoctorId = `DOC${String(count + 1).padStart(4, '0')}`;
    }

    // Check if doctor ID already exists
    const existingDoctor = await Doctor.findOne({ doctorId: finalDoctorId });
    if (existingDoctor) {
      console.log('❌ Doctor ID already exists:', finalDoctorId);
      return res.status(400).json({
        success: false,
        message: `Doctor ID ${finalDoctorId} already exists. Please use a different ID.`
      });
    }

    const doctor = await Doctor.create({
      doctorId: finalDoctorId,
      name,
      specialization,
      qualification,
      experience: experience || 0,
      consultationFee,
      phone,
      email,
      address,
      schedule,
    });

    console.log('✅ Doctor created successfully:', doctor._id);
    
    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor,
    });
  } catch (error) {
    console.error('❌ Error creating doctor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create doctor', 
      error: error.message 
    });
  }
};

// Get single doctor
const getDoctor = async (req, res) => {
  try {
    console.log('📥 Fetching doctor:', req.params.id);
    
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      console.log('❌ Doctor not found');
      return res.status(404).json({ 
        success: false,
        message: 'Doctor not found' 
      });
    }

    console.log('✅ Doctor found:', doctor._id);
    
    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    console.error('❌ Error fetching doctor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch doctor', 
      error: error.message 
    });
  }
};

// Update doctor
const updateDoctor = async (req, res) => {
  try {
    console.log('📥 Updating doctor:', req.params.id);
    console.log('Update data:', { ...req.body, password: req.body.password ? '***' : 'not provided' });
    
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      console.log('❌ Doctor not found');
      return res.status(404).json({ 
        success: false,
        message: 'Doctor not found' 
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle password update if provided
    if (updateData.newPassword) {
      // If updating password, verify current password first
      if (updateData.currentPassword) {
        // Get doctor with password field (using select to include password)
        const doctorWithPassword = await Doctor.findById(req.params.id).select('+password');
        
        if (!doctorWithPassword) {
          return res.status(404).json({
            success: false,
            message: 'Doctor not found'
          });
        }
        
        // Check if doctor has a password set
        if (doctorWithPassword.password) {
          // Verify current password (plain text comparison - matches settings controller pattern)
          if (doctorWithPassword.password !== updateData.currentPassword) {
            console.log('❌ Current password is incorrect');
            return res.status(400).json({
              success: false,
              message: 'Current password is incorrect'
            });
          }
        } else {
          // If no password is set, allow setting password without current password verification
          console.log('⚠️ No existing password, setting new password');
        }
        
        // Validate new password
        if (updateData.newPassword.length < 6) {
          return res.status(400).json({
            success: false,
            message: 'New password must be at least 6 characters long'
          });
        }
        
        // Set new password
        updateData.password = updateData.newPassword;
        console.log('✅ Password will be updated');
      } else {
        // If doctor already has a password, require current password
        const doctorWithPassword = await Doctor.findById(req.params.id).select('+password');
        if (doctorWithPassword && doctorWithPassword.password) {
          return res.status(400).json({
            success: false,
            message: 'Current password is required to change password'
          });
        } else {
          // If no password exists, allow setting password without current password
          if (updateData.newPassword.length < 6) {
            return res.status(400).json({
              success: false,
              message: 'New password must be at least 6 characters long'
            });
          }
          updateData.password = updateData.newPassword;
          console.log('✅ Setting initial password');
        }
      }
      
      // Remove password-related fields from update data
      delete updateData.currentPassword;
      delete updateData.newPassword;
      delete updateData.confirmPassword;
    }

    // Normalize email if provided
    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase().trim();
    }

    // Update fields
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    // Remove password from response
    const doctorResponse = updatedDoctor.toObject();
    delete doctorResponse.password;

    console.log('✅ Doctor updated successfully:', updatedDoctor._id);
    
    res.status(200).json({
      success: true,
      message: 'Doctor updated successfully',
      data: doctorResponse,
    });
  } catch (error) {
    console.error('❌ Error updating doctor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update doctor', 
      error: error.message 
    });
  }
};

// Delete doctor
const deleteDoctor = async (req, res) => {
  try {
    console.log('📥 Deleting doctor:', req.params.id);
    
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      console.log('❌ Doctor not found');
      return res.status(404).json({ 
        success: false,
        message: 'Doctor not found' 
      });
    }

    await Doctor.findByIdAndDelete(req.params.id);

    console.log('✅ Doctor deleted successfully');
    
    res.status(200).json({
      success: true,
      message: 'Doctor deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting doctor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete doctor', 
      error: error.message 
    });
  }
};

// Doctor login
const doctorLogin = async (req, res) => {
  try {
    console.log('🔐 Doctor login attempt...');
    console.log('📧 Login email:', req.body.email);
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log('❌ Missing email or password');
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }
    
    // Normalize email (lowercase and trim) to match database format
    const normalizedEmail = email.toLowerCase().trim();
    console.log('🔍 Searching for doctor with email:', normalizedEmail);
    
    // Find doctor by email and include password field
    const doctor = await Doctor.findOne({ email: normalizedEmail }).select('+password');
    
    if (!doctor) {
      console.log('❌ Doctor not found with email:', normalizedEmail);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    console.log('✅ Doctor found:', doctor.name, 'ID:', doctor._id);
    console.log('🔐 Checking password...');
    
    // Check if doctor has a password set in database
    if (!doctor.password || doctor.password.trim() === '') {
      console.log('❌ Doctor has no password set in database');
      return res.status(401).json({
        success: false,
        message: 'Password not set. Please contact administrator to set your password in Security Settings.'
      });
    }
    
    // Verify password matches the one stored in database
    // Compare trimmed passwords to handle any whitespace issues
    const storedPassword = doctor.password.trim();
    const providedPassword = password.trim();
    
    if (storedPassword !== providedPassword) {
      console.log('❌ Password mismatch for doctor:', doctor._id);
      console.log('   Stored password length:', storedPassword.length);
      console.log('   Provided password length:', providedPassword.length);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    console.log('✅ Password verified successfully');
    
    // Check if doctor is active
    if (doctor.status && doctor.status !== 'Active') {
      console.log('❌ Doctor account is not active:', doctor.status);
      return res.status(403).json({
        success: false,
        message: 'Your account is not active. Please contact administrator.'
      });
    }
    
    // Prepare doctor data for response (without password)
    const doctorData = {
      id: doctor._id,
      doctorId: doctor.doctorId,
      name: doctor.name,
      email: doctor.email,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      consultationFee: doctor.consultationFee,
      phone: doctor.phone,
      address: doctor.address,
      schedule: doctor.schedule,
      status: doctor.status,
      userType: 'doctor'
    };
    
    console.log('✅ Doctor login successful:', doctor.email);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: doctorData,
      token: `doctor-token-${doctor._id}-${Date.now()}` // Simple token for now
    });
  } catch (error) {
    console.error('❌ Error during doctor login:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to login', 
      error: error.message 
    });
  }
};

// Get doctor statistics
const getDoctorStats = async (req, res) => {
  try {
    console.log('📥 Fetching doctor statistics');
    
    const totalDoctors = await Doctor.countDocuments({ status: 'Active' });
    
    const specializationStats = await Doctor.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: '$specialization',
          count: { $sum: 1 },
          avgFee: { $avg: '$consultationFee' },
          avgExperience: { $avg: '$experience' }
        }
      }
    ]);

    const totalPatientsServed = await Doctor.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: null,
          total: { $sum: '$patientsServed' }
        }
      }
    ]);

    const avgRating = await Doctor.aggregate([
      { $match: { status: 'Active', rating: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    console.log('✅ Statistics calculated successfully');
    
    res.status(200).json({
      success: true,
      data: {
        totalDoctors,
        specializationStats,
        totalPatientsServed: totalPatientsServed[0]?.total || 0,
        averageRating: avgRating[0]?.avgRating || 0,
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
  getDoctors,
  createDoctor,
  getDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorStats,
  doctorLogin,
};
