import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Dashboard.css';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if doctor is logged in
    const isLoggedIn = localStorage.getItem('isDoctorLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
      navigate('/');
      return;
    }

    // Load doctor info from localStorage
    const doctorData = {
      id: localStorage.getItem('doctorId'),
      name: localStorage.getItem('doctorName'),
      email: localStorage.getItem('doctorEmail'),
      specialization: localStorage.getItem('doctorSpecialization')
    };
    setDoctor(doctorData);

    // Load appointments for this doctor
    loadAppointments();
  }, [navigate]);

  const loadAppointments = async () => {
    try {
      const response = await api.getAppointments();
      const allAppointments = response?.data || response || [];
      // Filter appointments for this doctor
      const doctorName = localStorage.getItem('doctorName');
      const doctorAppointments = allAppointments.filter(apt => 
        apt.doctorName === doctorName || apt.doctorId === localStorage.getItem('doctorId')
      );
      setAppointments(doctorAppointments);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('doctorToken');
    localStorage.removeItem('isDoctorLoggedIn');
    localStorage.removeItem('doctorId');
    localStorage.removeItem('doctorName');
    localStorage.removeItem('doctorEmail');
    localStorage.removeItem('doctorSpecialization');
    localStorage.removeItem('userType');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="loading"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px 30px', marginBottom: '30px', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '600' }}>
              <i className="fas fa-user-md" style={{ marginRight: '10px' }}></i>
              Doctor Dashboard
            </h1>
            <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>
              Welcome, Dr. {doctor?.name || 'Doctor'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '10px 20px',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Doctor Info Card */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '25px',
          marginBottom: '30px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#667eea', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className="fas fa-user-md"></i>
            Doctor Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <div>
              <label style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>Name</label>
              <p style={{ margin: '5px 0 0 0', fontSize: '16px', fontWeight: '600' }}>Dr. {doctor?.name || 'N/A'}</p>
            </div>
            <div>
              <label style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>Email</label>
              <p style={{ margin: '5px 0 0 0', fontSize: '16px', fontWeight: '600' }}>{doctor?.email || 'N/A'}</p>
            </div>
            <div>
              <label style={{ color: '#666', fontSize: '14px', fontWeight: '500' }}>Specialization</label>
              <p style={{ margin: '5px 0 0 0', fontSize: '16px', fontWeight: '600' }}>{doctor?.specialization || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Appointments Section */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '25px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#667eea', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className="fas fa-calendar-check"></i>
            My Appointments ({appointments.length})
          </h3>

          {appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <i className="fas fa-calendar-times" style={{ fontSize: '48px', marginBottom: '15px', opacity: 0.5 }}></i>
              <p>No appointments scheduled yet.</p>
            </div>
          ) : (
            <div style={{ marginTop: '20px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#667eea' }}>Appointment ID</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#667eea' }}>Patient Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#667eea' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#667eea' }}>Time</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#667eea' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => {
                    const appointmentDate = appointment.date || appointment.appointmentDate;
                    const appointmentTime = appointment.time || appointment.appointmentTime || '-';
                    const patientName = appointment.patientName || `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim() || '-';
                    
                    return (
                      <tr key={appointment._id || appointment.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                        <td style={{ padding: '12px' }}>{appointment.appointmentId || `APT${appointment._id?.slice(-4)}`}</td>
                        <td style={{ padding: '12px' }}>{patientName}</td>
                        <td style={{ padding: '12px' }}>{appointmentDate ? new Date(appointmentDate).toLocaleDateString() : '-'}</td>
                        <td style={{ padding: '12px' }}>{appointmentTime}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            background: appointment.status === 'Confirmed' ? '#10b981' : 
                                        appointment.status === 'Completed' ? '#3b82f6' :
                                        appointment.status === 'Cancelled' ? '#ef4444' : '#f59e0b',
                            color: 'white'
                          }}>
                            {appointment.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;


