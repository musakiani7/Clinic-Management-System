const Appointment = require('../models/Appointment');

// Get all appointments with optional filters
const getAppointments = async (req, res) => {
  try {
    console.log('📥 GET /api/appointments - Fetching appointments');
    const { status, doctorName, patientName, startDate, endDate } = req.query;
    
    let filter = {};
    
    if (status) filter.status = status;
    if (doctorName) filter.doctorName = new RegExp(doctorName, 'i');
    if (patientName) filter.patientName = new RegExp(patientName, 'i');
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    const appointments = await Appointment.find(filter).sort({ date: -1, time: -1 });
    console.log(`✅ Found ${appointments.length} appointments`);
    res.json(appointments);
  } catch (error) {
    console.error('❌ Error fetching appointments:', error);
    res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
};

// Create new appointment
const createAppointment = async (req, res) => {
  try {
    console.log('📥 POST /api/appointments - Creating new appointment');
    console.log('📋 Request body:', JSON.stringify(req.body, null, 2));
    
    // Use provided appointmentId or generate one
    let appointmentId = req.body.appointmentId;
    
    if (appointmentId) {
      // Check if appointmentId already exists
      const existingAppointment = await Appointment.findOne({ appointmentId });
      if (existingAppointment) {
        return res.status(400).json({ message: 'Appointment ID already exists. Please use a different ID.' });
      }
    } else {
      // Auto-generate appointmentId
      const count = await Appointment.countDocuments();
      appointmentId = `APT${String(count + 1).padStart(4, '0')}`;
    }
    
    // Fetch doctor details if doctorId is provided
    let doctorInfo = {};
    if (req.body.doctorId) {
      try {
        const Doctor = require('../models/Doctor');
        const doctor = await Doctor.findById(req.body.doctorId);
        if (doctor) {
          doctorInfo = {
            doctorName: doctor.name || req.body.doctorName || '',
            doctorId: doctor.doctorId || req.body.doctorId,
            specialty: doctor.specialization || req.body.specialty || ''
          };
          console.log('👨‍⚕️ Doctor found:', doctorInfo);
        } else {
          console.log('⚠️ Doctor not found, using provided data');
          doctorInfo = {
            doctorName: req.body.doctorName || '',
            doctorId: req.body.doctorId,
            specialty: req.body.specialty || ''
          };
        }
      } catch (doctorError) {
        console.log('⚠️ Error fetching doctor, using provided data:', doctorError.message);
        doctorInfo = {
          doctorName: req.body.doctorName || '',
          doctorId: req.body.doctorId,
          specialty: req.body.specialty || ''
        };
      }
    } else {
      // Use provided doctor information
      doctorInfo = {
        doctorName: req.body.doctorName || '',
        doctorId: req.body.doctorId || '',
        specialty: req.body.specialty || ''
      };
    }
    
    // Normalize data - handle both field name formats
    const appointmentData = {
      ...req.body,
      appointmentId,
      // Ensure doctor information is set
      doctorName: doctorInfo.doctorName,
      doctorId: doctorInfo.doctorId,
      specialty: doctorInfo.specialty
    };
    
    // Normalize date fields
    if (appointmentData.appointmentDate && !appointmentData.date) {
      appointmentData.date = new Date(appointmentData.appointmentDate);
    } else if (appointmentData.date) {
      appointmentData.date = new Date(appointmentData.date);
    }
    
    // Normalize time fields
    if (appointmentData.appointmentTime && !appointmentData.time) {
      appointmentData.time = appointmentData.appointmentTime;
    }
    
    // Normalize patient name - combine firstName and lastName if patientName not provided
    if (!appointmentData.patientName && (appointmentData.firstName || appointmentData.lastName)) {
      appointmentData.patientName = `${appointmentData.firstName || ''} ${appointmentData.lastName || ''}`.trim();
    }
    
    // Ensure email is lowercase
    if (appointmentData.email) {
      appointmentData.email = appointmentData.email.toLowerCase().trim();
    }
    
    // Set default status if not provided
    if (!appointmentData.status) {
      appointmentData.status = 'Pending';
    }
    
    console.log('💾 Saving appointment data:', JSON.stringify(appointmentData, null, 2));
    
    const appointment = new Appointment(appointmentData);
    await appointment.save();
    
    console.log('✅ Appointment created successfully:', appointmentId);
    console.log('📊 Appointment details:', {
      appointmentId: appointment.appointmentId,
      patientName: appointment.patientName,
      doctorName: appointment.doctorName,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status
    });
    
    res.status(201).json(appointment);
  } catch (error) {
    console.error('❌ Error creating appointment:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(500).json({ message: 'Error creating appointment', error: error.message });
  }
};

// Get single appointment by ID (supports both MongoDB _id and appointmentId)
const getAppointment = async (req, res) => {
  try {
    console.log('📥 GET /api/appointments/:id - Fetching appointment:', req.params.id);
    
    let appointment;
    // Check if the ID is a valid MongoDB ObjectId format
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      appointment = await Appointment.findById(req.params.id);
    } else {
      // Otherwise, search by appointmentId
      appointment = await Appointment.findOne({ appointmentId: req.params.id });
    }
    
    if (!appointment) {
      console.log('❌ Appointment not found');
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    console.log('✅ Appointment found:', appointment.appointmentId);
    res.json(appointment);
  } catch (error) {
    console.error('❌ Error fetching appointment:', error);
    res.status(500).json({ message: 'Error fetching appointment', error: error.message });
  }
};

// Update appointment
const updateAppointment = async (req, res) => {
  try {
    console.log('📥 PUT /api/appointments/:id - Updating appointment:', req.params.id);
    
    let appointment;
    // Check if the ID is a valid MongoDB ObjectId format
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      appointment = await Appointment.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
    } else {
      // Otherwise, search by appointmentId
      appointment = await Appointment.findOneAndUpdate(
        { appointmentId: req.params.id },
        req.body,
        { new: true, runValidators: true }
      );
    }
    
    if (!appointment) {
      console.log('❌ Appointment not found');
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    console.log('✅ Appointment updated:', appointment.appointmentId);
    res.json(appointment);
  } catch (error) {
    console.error('❌ Error updating appointment:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(500).json({ message: 'Error updating appointment', error: error.message });
  }
};

// Delete appointment
const deleteAppointment = async (req, res) => {
  try {
    console.log('📥 DELETE /api/appointments/:id - Deleting appointment:', req.params.id);
    
    let appointment;
    // Check if the ID is a valid MongoDB ObjectId format
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      appointment = await Appointment.findByIdAndDelete(req.params.id);
    } else {
      // Otherwise, search by appointmentId
      appointment = await Appointment.findOneAndDelete({ appointmentId: req.params.id });
    }
    
    if (!appointment) {
      console.log('❌ Appointment not found');
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    console.log('✅ Appointment deleted:', appointment.appointmentId);
    res.json({ message: 'Appointment deleted successfully', appointment });
  } catch (error) {
    console.error('❌ Error deleting appointment:', error);
    res.status(500).json({ message: 'Error deleting appointment', error: error.message });
  }
};

// Get appointment statistics
const getAppointmentStats = async (req, res) => {
  try {
    console.log('📥 GET /api/appointments/stats - Fetching appointment statistics');
    
    const totalAppointments = await Appointment.countDocuments();
    
    const statusCounts = await Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const doctorCounts = await Appointment.aggregate([
      {
        $group: {
          _id: '$doctorName',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    
    const todayAppointments = await Appointment.countDocuments({
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });
    
    const upcomingAppointments = await Appointment.countDocuments({
      date: { $gte: new Date() },
      status: { $in: ['Scheduled', 'Confirmed'] }
    });
    
    const stats = {
      total: totalAppointments,
      byStatus: statusCounts.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
      byDoctor: doctorCounts,
      today: todayAppointments,
      upcoming: upcomingAppointments
    };
    
    console.log('✅ Statistics calculated');
    res.json(stats);
  } catch (error) {
    console.error('❌ Error fetching appointment statistics:', error);
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
};

module.exports = {
  getAppointments,
  createAppointment,
  getAppointment,
  updateAppointment,
  deleteAppointment,
  getAppointmentStats
};
