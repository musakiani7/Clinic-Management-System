import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

const api = {
  // Auth
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  logout: () => axiosInstance.post('/auth/logout'),
  getCurrentUser: () => axiosInstance.get('/auth/me'),

  // Users
  getUsers: (params) => axiosInstance.get('/users', { params }),
  getUser: (id) => axiosInstance.get(`/users/${id}`),
  updateUser: (id, data) => axiosInstance.put(`/users/${id}`, data),
  deleteUser: (id) => axiosInstance.delete(`/users/${id}`),

  // Doctors
  getDoctors: (params) => axiosInstance.get('/doctors', { params }),
  getDoctor: (id) => axiosInstance.get(`/doctors/${id}`),
  createDoctor: (data) => axiosInstance.post('/doctors', data),
  updateDoctor: (id, data) => axiosInstance.put(`/doctors/${id}`, data),
  deleteDoctor: (id) => axiosInstance.delete(`/doctors/${id}`),

  // Patients
  getPatients: (params) => axiosInstance.get('/patients', { params }),
  getPatient: (id) => axiosInstance.get(`/patients/${id}`),
  createPatient: (data) => axiosInstance.post('/patients', data),
  updatePatient: (id, data) => axiosInstance.put(`/patients/${id}`, data),
  deletePatient: (id) => axiosInstance.delete(`/patients/${id}`),

  // Employees
  getEmployees: (params) => axiosInstance.get('/employees', { params }),
  getEmployee: (id) => axiosInstance.get(`/employees/${id}`),
  createEmployee: (data) => axiosInstance.post('/employees', data),
  updateEmployee: (id, data) => axiosInstance.put(`/employees/${id}`, data),
  deleteEmployee: (id) => axiosInstance.delete(`/employees/${id}`),

  // Appointments
  getAppointments: (params) => axiosInstance.get('/appointments', { params }),
  getAppointment: (id) => axiosInstance.get(`/appointments/${id}`),
  createAppointment: (data) => axiosInstance.post('/appointments', data),
  updateAppointment: (id, data) => axiosInstance.put(`/appointments/${id}`, data),
  deleteAppointment: (id) => axiosInstance.delete(`/appointments/${id}`),

  // Invoices
  getInvoices: (params) => axiosInstance.get('/invoices', { params }),
  getInvoice: (id) => axiosInstance.get(`/invoices/${id}`),
  createInvoice: (data) => axiosInstance.post('/invoices', data),
  updateInvoice: (id, data) => axiosInstance.put(`/invoices/${id}`, data),
  deleteInvoice: (id) => axiosInstance.delete(`/invoices/${id}`),

  // Prescriptions
  getPrescriptions: (params) => axiosInstance.get('/prescriptions', { params }),
  getPrescription: (id) => axiosInstance.get(`/prescriptions/${id}`),
  createPrescription: (data) => axiosInstance.post('/prescriptions', data),
  updatePrescription: (id, data) => axiosInstance.put(`/prescriptions/${id}`, data),
  deletePrescription: (id) => axiosInstance.delete(`/prescriptions/${id}`),

  // Services
  getServices: (params) => axiosInstance.get('/services', { params }),
  getService: (id) => axiosInstance.get(`/services/${id}`),
  createService: (data) => axiosInstance.post('/services', data),
  updateService: (id, data) => axiosInstance.put(`/services/${id}`, data),
  deleteService: (id) => axiosInstance.delete(`/services/${id}`),

  // Financial
  getIncomes: (params) => axiosInstance.get('/financial/incomes', { params }),
  createIncome: (data) => axiosInstance.post('/financial/incomes', data),
  deleteIncome: (id) => axiosInstance.delete(`/financial/incomes/${id}`),
  getExpenses: (params) => axiosInstance.get('/financial/expenses', { params }),
  createExpense: (data) => axiosInstance.post('/financial/expenses', data),
  deleteExpense: (id) => axiosInstance.delete(`/financial/expenses/${id}`),
  getFinancialSummary: (params) => axiosInstance.get('/financial/summary', { params }),

  // Employees
  getEmployees: (params) => axiosInstance.get('/employees', { params }),
  getEmployee: (id) => axiosInstance.get(`/employees/${id}`),
  createEmployee: (data) => axiosInstance.post('/employees', data),
  updateEmployee: (id, data) => axiosInstance.put(`/employees/${id}`, data),
  deleteEmployee: (id) => axiosInstance.delete(`/employees/${id}`),
  getEmployeeStats: () => axiosInstance.get('/employees/stats'),

  // Roles
  getRoles: () => axiosInstance.get('/roles'),
  getRole: (id) => axiosInstance.get(`/roles/${id}`),
  createRole: (data) => axiosInstance.post('/roles', data),
  updateRole: (id, data) => axiosInstance.put(`/roles/${id}`, data),
  deleteRole: (id) => axiosInstance.delete(`/roles/${id}`),

  // Settings
  getSettings: () => axiosInstance.get('/settings'),
  updateSettings: (data) => axiosInstance.put('/settings', data),
  uploadProfilePicture: (data) => axiosInstance.post('/settings/profile-picture', data),
  removeProfilePicture: () => axiosInstance.delete('/settings/profile-picture'),
  changePassword: (data) => axiosInstance.post('/settings/change-password', data),
  verifyCredentials: (data) => axiosInstance.post('/settings/verify-credentials', data),

  // Reports
  getDashboardStats: () => axiosInstance.get('/reports/dashboard'),
  getAppointmentReports: (params) => axiosInstance.get('/reports/appointments', { params }),
  getFinancialReports: (params) => axiosInstance.get('/reports/financial', { params }),
  
  // Report Generation & Management
  getReportStats: () => axiosInstance.get('/reports/stats'),
  getReports: (params) => axiosInstance.get('/reports', { params }),
  getReport: (id) => axiosInstance.get(`/reports/${id}`),
  deleteReport: (id) => axiosInstance.delete(`/reports/${id}`),
  generatePatientReport: (data) => axiosInstance.post('/reports/patients', data),
  generateAppointmentReport: (data) => axiosInstance.post('/reports/appointments', data),
  generateEmployeeReport: (data) => axiosInstance.post('/reports/employees', data),
  generateFinancialReport: (data) => axiosInstance.post('/reports/financial', data),
  
  // User Logs
  getUserLogs: (params) => axiosInstance.get('/reports/user-logs', { params }),
  createUserLog: (data) => axiosInstance.post('/reports/user-logs', data),

  // Payroll
  getPayrolls: (params) => axiosInstance.get('/payroll', { params }),
  getPayroll: (id) => axiosInstance.get(`/payroll/${id}`),
  createPayroll: (data) => axiosInstance.post('/payroll', data),
  updatePayroll: (id, data) => axiosInstance.put(`/payroll/${id}`, data),
  deletePayroll: (id) => axiosInstance.delete(`/payroll/${id}`),
  savePayroll: (data) => axiosInstance.post('/reports/payroll/save', data),
  generatePayrollReport: (data) => axiosInstance.post('/reports/payroll', data),

  // Contact
  sendContactMessage: (data) => axiosInstance.post('/contact', data),
};

export default api;
