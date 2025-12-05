import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Appointment.css';

const Appointment = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    specialty: '',
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    reason: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const response = await api.getDoctors();
      // Handle different response formats - backend returns { success: true, count: X, data: doctors }
      const doctorsData = response?.data || response?.doctors || (Array.isArray(response) ? response : []);
      setDoctors(Array.isArray(doctorsData) ? doctorsData : []);
      console.log('Doctors loaded:', Array.isArray(doctorsData) ? doctorsData.length : 0);
    } catch (err) {
      console.error('Failed to load doctors:', err);
      setDoctors([]);
    }
  };

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleTimeSelect = (time) => {
    setFormData({
      ...formData,
      appointmentTime: time
    });
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.doctorId || !formData.appointmentDate || !formData.appointmentTime) {
        setError('Please select a doctor, date, and time slot');
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
        setError('Please fill in all required fields');
        return;
      }
    }
    setError('');
    setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Get selected doctor details
      const selectedDoctor = doctors.find(d => (d._id === formData.doctorId || d.id === formData.doctorId));
      
      // Prepare appointment data with doctor information
      const appointmentData = {
        ...formData,
        doctorName: selectedDoctor?.name || '',
        doctorId: selectedDoctor?.doctorId || selectedDoctor?._id || formData.doctorId,
        specialty: selectedDoctor?.specialization || formData.specialty || '',
        patientName: `${formData.firstName} ${formData.lastName}`.trim(),
        firstName: formData.firstName,
        lastName: formData.lastName,
        date: formData.appointmentDate,
        appointmentDate: formData.appointmentDate,
        time: formData.appointmentTime,
        appointmentTime: formData.appointmentTime
      };

      await api.createAppointment(appointmentData);
      setCurrentStep(4); // Success step
    } catch (err) {
      setError(err.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="appointment-body">
      <div className="appointment-container">
        <div className="back-link">
          <Link to="/">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
        </div>

        <div className="appointment-card">
          <div className="appointment-header">
            <div className="appointment-logo">
              <i className="fas fa-calendar-alt"></i>
            </div>
            <h1 className="appointment-title">
              {currentStep === 4 ? 'Appointment Confirmed!' : 'Book Appointment'}
            </h1>

            {/* Progress Steps */}
            {currentStep < 4 && (
              <div className="progress-steps">
                <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
                  <div className="step-number">1</div>
                </div>
                <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
                  <div className="step-number">2</div>
                </div>
                <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                  <div className="step-number">3</div>
                </div>
              </div>
            )}
          </div>

          <div className="appointment-content">
            {error && (
              <div className="alert alert-error">
                <i className="fas fa-exclamation-circle"></i>
                <span>{error}</span>
              </div>
            )}

            {/* Step 1: Doctor & Time Selection */}
            {currentStep === 1 && (
              <div className="step-content active">
                <h3 className="step-title">Select Doctor & Time</h3>

                <div className="form-group">
                  <label htmlFor="doctorId" className="form-label">Select Doctor *</label>
                  <select
                    id="doctorId"
                    className="form-input"
                    value={formData.doctorId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Choose a doctor</option>
                    {doctors.map((doctor) => (
                      <option key={doctor._id || doctor.id} value={doctor._id || doctor.id}>
                        Dr. {doctor.name} - {doctor.specialization || 'General'}
                      </option>
                    ))}
                  </select>
                  {doctors.length === 0 && (
                    <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '5px' }}>
                      No doctors available. Please contact the clinic.
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="specialty" className="form-label">Medical Specialty</label>
                  <select
                    id="specialty"
                    className="form-input"
                    value={formData.specialty}
                    onChange={handleInputChange}
                  >
                    <option value="">Choose specialty (optional)</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Orthopedic">Orthopedic</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="ENT Specialist">ENT Specialist</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Dentist">Dentist</option>
                    <option value="Ophthalmologist">Ophthalmologist</option>
                    <option value="Psychiatrist">Psychiatrist</option>
                    <option value="Surgeon">Surgeon</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="appointmentDate" className="form-label">Appointment Date</label>
                  <input
                    type="date"
                    id="appointmentDate"
                    className="form-input"
                    value={formData.appointmentDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Select Time Slot</label>
                  <div className="time-slots">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        className={`time-slot ${formData.appointmentTime === time ? 'selected' : ''}`}
                        onClick={() => handleTimeSelect(time)}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="step-buttons">
                  <button type="button" className="btn btn-primary btn-full" onClick={nextStep}>
                    Next Step
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Patient Information */}
            {currentStep === 2 && (
              <div className="step-content active">
                <h3 className="step-title">Your Information</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName" className="form-label">First Name</label>
                    <input
                      type="text"
                      id="firstName"
                      className="form-input"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="lastName" className="form-label">Last Name</label>
                    <input
                      type="text"
                      id="lastName"
                      className="form-input"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      type="email"
                      id="email"
                      className="form-input"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone" className="form-label">Phone</label>
                    <input
                      type="tel"
                      id="phone"
                      className="form-input"
                      placeholder="+92 300 1234567"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reason" className="form-label">Reason for Visit</label>
                  <input
                    type="text"
                    id="reason"
                    className="form-input"
                    placeholder="Brief description"
                    value={formData.reason}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="notes" className="form-label">Additional Notes (Optional)</label>
                  <textarea
                    id="notes"
                    className="form-input form-textarea"
                    placeholder="Any additional information..."
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>

                <div className="step-buttons">
                  <button type="button" className="btn btn-outline" onClick={prevStep}>
                    <i className="fas fa-arrow-left"></i>
                    Back
                  </button>
                  <button type="button" className="btn btn-primary" onClick={nextStep}>
                    Review
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Confirm */}
            {currentStep === 3 && (
              <div className="step-content active">
                <h3 className="step-title">Review Your Appointment</h3>

                <div className="appointment-summary">
                  <div className="summary-item">
                    <span className="summary-label">Doctor:</span>
                    <span className="summary-value">
                      {doctors.find(d => (d._id === formData.doctorId || d.id === formData.doctorId))?.name || 'Not selected'}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Specialization:</span>
                    <span className="summary-value">
                      {doctors.find(d => (d._id === formData.doctorId || d.id === formData.doctorId))?.specialization || formData.specialty || 'N/A'}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Date:</span>
                    <span className="summary-value">{formData.appointmentDate}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Time:</span>
                    <span className="summary-value">{formData.appointmentTime}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Patient:</span>
                    <span className="summary-value">{formData.firstName} {formData.lastName}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Email:</span>
                    <span className="summary-value">{formData.email}</span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">Phone:</span>
                    <span className="summary-value">{formData.phone}</span>
                  </div>
                </div>

                <div className="step-buttons">
                  <button type="button" className="btn btn-outline" onClick={prevStep}>
                    <i className="fas fa-arrow-left"></i>
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="loading"></span> Booking...
                      </>
                    ) : (
                      <>
                        Confirm Booking
                        <i className="fas fa-check"></i>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Success */}
            {currentStep === 4 && (
              <div className="step-content active">
                <div className="success-content">
                  <div className="success-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <h3 className="success-title">Appointment Booked Successfully!</h3>
                  <p className="success-description">
                    Your appointment has been confirmed. You will receive a confirmation email shortly.
                  </p>

                  <div className="appointment-details">
                    <h4>Appointment Details</h4>
                    <div className="detail-item">
                      <span className="detail-label">Date:</span>
                      <span className="detail-value">{formData.appointmentDate}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Time:</span>
                      <span className="detail-value">{formData.appointmentTime}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Doctor:</span>
                      <span className="detail-value">
                        Dr. {doctors.find(d => (d._id === formData.doctorId || d.id === formData.doctorId))?.name || 'Not selected'}
                      </span>
                    </div>
                  </div>

                  <div className="success-buttons">
                    <button className="btn btn-outline" onClick={() => navigate('/')}>
                      <i className="fas fa-home"></i>
                      Back to Home
                    </button>
                    <button className="btn btn-primary" onClick={() => window.location.reload()}>
                      <i className="fas fa-plus"></i>
                      Book Another
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointment;
