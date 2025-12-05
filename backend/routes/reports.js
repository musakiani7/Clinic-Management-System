const express = require('express');
const router = express.Router();
const {
  getReports,
  getReport,
  generatePatientReport,
  generateAppointmentReport,
  generateEmployeeReport,
  generateFinancialReport,
  generatePayrollReport,
  savePayroll,
  getUserLogs,
  createUserLog,
  deleteReport,
  getReportStats,
  getDashboardStats
} = require('../controllers/reportController');

// GET /api/reports/dashboard - Get dashboard statistics
router.get('/dashboard', getDashboardStats);

// GET /api/reports/stats - Get report statistics
router.get('/stats', getReportStats);

// GET /api/reports/user-logs - Get user logs
// POST /api/reports/user-logs - Create user log
router.route('/user-logs')
  .get(getUserLogs)
  .post(createUserLog);

// POST /api/reports/patients - Generate patient report
router.post('/patients', generatePatientReport);

// POST /api/reports/appointments - Generate appointment report
router.post('/appointments', generateAppointmentReport);

// POST /api/reports/employees - Generate employee report
router.post('/employees', generateEmployeeReport);

// POST /api/reports/financial - Generate financial report
router.post('/financial', generateFinancialReport);

// POST /api/reports/payroll/save - Save payroll data
router.post('/payroll/save', savePayroll);

// POST /api/reports/payroll - Generate payroll report
router.post('/payroll', generatePayrollReport);

// GET /api/reports - Get all reports
router.get('/', getReports);

// GET /api/reports/:id - Get single report
// DELETE /api/reports/:id - Delete report
router.route('/:id')
  .get(getReport)
  .delete(deleteReport);

module.exports = router;
