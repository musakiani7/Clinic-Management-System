const Report = require('../models/Report');
const UserLog = require('../models/UserLog');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Employee = require('../models/Employee');
const Invoice = require('../models/Invoice');
const Payroll = require('../models/Payroll');
const Doctor = require('../models/Doctor');
const PDFGenerator = require('../utils/pdfGenerator');
const path = require('path');
const fs = require('fs');

// @desc    Get all reports
// @route   GET /api/reports
// @access  Private
exports.getReports = async (req, res) => {
  try {
    const { reportType, status, startDate, endDate } = req.query;
    
    let query = {};
    
    if (reportType) {
      query.reportType = reportType;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const reports = await Report.find(query).sort({ createdAt: -1 });
    
    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
exports.getReport = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid report ID format' });
    }
    
    const report = await Report.findById(id);
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    res.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ message: 'Error fetching report', error: error.message });
  }
};

// @desc    Generate patient report
// @route   POST /api/reports/patients
// @access  Private
exports.generatePatientReport = async (req, res) => {
  try {
    console.log('📊 Generating patient report...');
    const { startDate, endDate, generatedBy } = req.body;
    
    // Fetch all patients from database
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    console.log('🔍 Fetching patients from database...');
    const patients = await Patient.find(query).sort({ createdAt: -1 });
    console.log(`✅ Found ${patients.length} patients`);
    
    // Calculate statistics
    const genderStats = patients.reduce((acc, p) => {
      acc[p.gender] = (acc[p.gender] || 0) + 1;
      return acc;
    }, {});
    
    const bloodGroupStats = patients.reduce((acc, p) => {
      if (p.bloodGroup) {
        acc[p.bloodGroup] = (acc[p.bloodGroup] || 0) + 1;
      }
      return acc;
    }, {});
    
    const averageAge = patients.length > 0 
      ? Math.round(patients.reduce((sum, p) => sum + (p.age || 0), 0) / patients.length) 
      : 0;
    
    // Generate PDF
    console.log('📄 Creating PDF document...');
    const pdfGen = new PDFGenerator();
    const doc = pdfGen.createDocument();
    console.log('✅ PDF document created');
    
    console.log('📝 Adding header...');
    pdfGen.addHeader(
      'Patient Report',
      `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
    );
    console.log('✅ Header added');
    
    // Summary Section
    console.log('📊 Adding summary section...');
    pdfGen.addSection('Report Summary');
    pdfGen.addSummaryBox([
      { label: 'Total Patients', value: patients.length },
      { label: 'Male Patients', value: genderStats['Male'] || 0 },
      { label: 'Female Patients', value: genderStats['Female'] || 0 },
      { label: 'Average Age', value: averageAge + ' years' },
      { label: 'Date Range', value: startDate && endDate ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}` : 'All Time' }
    ]);
    console.log('✅ Summary added');
    
    // Patient Details Table
    console.log('📋 Adding patient details table...');
    pdfGen.addSection('Patient Details');
    const headers = ['Patient ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Phone', 'Email'];
    const rows = patients.map(p => [
      p.patientId || '-',
      p.name || '-',
      p.age || '-',
      p.gender || '-',
      p.bloodGroup || '-',
      p.phone || '-',
      p.email || '-'
    ]);
    
    pdfGen.addTable(headers, rows, [60, 80, 40, 50, 60, 80, 125]);
    console.log('✅ Table added');
    
    console.log('📝 Adding footer...');
    pdfGen.addFooter(`Clinic Management System - Patient Report - Total Records: ${patients.length}`);
    console.log('✅ Footer added');
    
    // Save PDF
    const fileName = `Patient_Report_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    console.log(`💾 Saving PDF to: ${filePath}`);
    
    // Ensure uploads directory exists
    if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
      console.log('📁 Created uploads directory');
    }
    
    await pdfGen.saveToFile(filePath);
    console.log('✅ PDF saved successfully');
    
    // Save report metadata to database
    const report = await Report.create({
      reportType: 'Patient Reports',
      reportName: `Patient Report - ${new Date().toLocaleDateString()}`,
      startDate,
      endDate,
      generatedBy,
      data: { 
        totalPatients: patients.length,
        genderStats,
        bloodGroupStats,
        averageAge
      },
      status: 'Generated',
      fileFormat: 'PDF',
      fileUrl: `/uploads/${fileName}`
    });
    
    res.status(201).json({ 
      message: 'Patient report generated successfully', 
      report,
      downloadUrl: `/uploads/${fileName}`,
      filePath: filePath
    });
  } catch (error) {
    console.error('Error generating patient report:', error);
    res.status(500).json({ message: 'Error generating patient report', error: error.message });
  }
};

// @desc    Generate appointment report
// @route   POST /api/reports/appointments
// @access  Private
exports.generateAppointmentReport = async (req, res) => {
  try {
    const { startDate, endDate, generatedBy } = req.body;
    
    // Fetch all appointments from database
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const appointments = await Appointment.find(query).sort({ createdAt: -1 });
    
    // Calculate statistics
    const statusStats = appointments.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {});
    
    // Generate PDF
    const pdfGen = new PDFGenerator();
    const doc = pdfGen.createDocument();
    
    pdfGen.addHeader(
      'Appointment Report',
      `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
    );
    
    // Summary Section
    pdfGen.addSection('Report Summary');
    pdfGen.addSummaryBox([
      { label: 'Total Appointments', value: appointments.length },
      { label: 'Confirmed', value: statusStats['Confirmed'] || 0 },
      { label: 'Pending', value: statusStats['Pending'] || 0 },
      { label: 'Completed', value: statusStats['Completed'] || 0 },
      { label: 'Cancelled', value: statusStats['Cancelled'] || 0 }
    ]);
    
    // Appointment Details Table
    pdfGen.addSection('Appointment Details');
    const headers = ['Appointment ID', 'Patient Name', 'Doctor/Specialty', 'Date', 'Time', 'Status'];
    const rows = appointments.map(a => [
      a.appointmentId || '-',
      a.patientName || `${a.firstName || ''} ${a.lastName || ''}`.trim() || '-',
      a.doctorName || a.specialty || '-',
      a.date || a.appointmentDate ? new Date(a.date || a.appointmentDate).toLocaleDateString() : '-',
      a.time || a.appointmentTime || '-',
      a.status || '-'
    ]);
    
    pdfGen.addTable(headers, rows, [80, 100, 100, 70, 60, 85]);
    
    pdfGen.addFooter(`Clinic Management System - Appointment Report - Total Records: ${appointments.length}`);
    
    // Save PDF
    const fileName = `Appointment_Report_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    
    if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
    }
    
    await pdfGen.saveToFile(filePath);
    
    // Save report metadata to database
    const report = await Report.create({
      reportType: 'Appointment Reports',
      reportName: `Appointment Report - ${new Date().toLocaleDateString()}`,
      startDate,
      endDate,
      generatedBy,
      data: { 
        totalAppointments: appointments.length,
        statusStats
      },
      status: 'Generated',
      fileFormat: 'PDF',
      fileUrl: `/uploads/${fileName}`
    });
    
    res.status(201).json({ 
      message: 'Appointment report generated successfully', 
      report,
      downloadUrl: `/uploads/${fileName}`,
      filePath: filePath
    });
  } catch (error) {
    console.error('Error generating appointment report:', error);
    res.status(500).json({ message: 'Error generating appointment report', error: error.message });
  }
};

// @desc    Generate employee report
// @route   POST /api/reports/employees
// @access  Private
exports.generateEmployeeReport = async (req, res) => {
  try {
    const { startDate, endDate, generatedBy } = req.body;
    
    // Fetch all employees from database
    let query = {};
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const employees = await Employee.find(query).sort({ createdAt: -1 });
    
    // Calculate statistics
    const departmentStats = employees.reduce((acc, e) => {
      acc[e.department] = (acc[e.department] || 0) + 1;
      return acc;
    }, {});
    
    const roleStats = employees.reduce((acc, e) => {
      acc[e.role] = (acc[e.role] || 0) + 1;
      return acc;
    }, {});
    
    const totalSalary = employees.reduce((sum, e) => sum + (e.salary || 0), 0);
    
    // Generate PDF
    const pdfGen = new PDFGenerator();
    const doc = pdfGen.createDocument();
    
    pdfGen.addHeader(
      'Employee Report',
      `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
    );
    
    // Summary Section
    pdfGen.addSection('Report Summary');
    pdfGen.addSummaryBox([
      { label: 'Total Employees', value: employees.length },
      { label: 'Total Monthly Salary', value: `Rs. ${totalSalary.toLocaleString('en-IN')}` },
      { label: 'Average Salary', value: employees.length > 0 ? `Rs. ${Math.round(totalSalary / employees.length).toLocaleString('en-IN')}` : 'Rs. 0' },
      { label: 'Departments', value: Object.keys(departmentStats).length }
    ]);
    
    // Employee Details Table
    pdfGen.addSection('Employee Details');
    const headers = ['Employee ID', 'Name', 'Department', 'Role', 'Salary', 'Phone', 'Email'];
    const rows = employees.map(e => [
      e.employeeId || '-',
      e.name || '-',
      e.department || '-',
      e.role || '-',
      e.salary ? `Rs. ${e.salary.toLocaleString('en-IN')}` : '-',
      e.phone || '-',
      e.email || '-'
    ]);
    
    pdfGen.addTable(headers, rows, [65, 80, 70, 70, 55, 75, 80]);
    
    pdfGen.addFooter(`Clinic Management System - Employee Report - Total Records: ${employees.length}`);
    
    // Save PDF
    const fileName = `Employee_Report_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    
    if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
    }
    
    await pdfGen.saveToFile(filePath);
    
    // Save report metadata to database
    const report = await Report.create({
      reportType: 'Employee Reports',
      reportName: `Employee Report - ${new Date().toLocaleDateString()}`,
      startDate,
      endDate,
      generatedBy,
      data: { 
        totalEmployees: employees.length,
        departmentStats,
        roleStats,
        totalSalary
      },
      status: 'Generated',
      fileFormat: 'PDF',
      fileUrl: `/uploads/${fileName}`
    });
    
    res.status(201).json({ 
      message: 'Employee report generated successfully', 
      report,
      downloadUrl: `/uploads/${fileName}`,
      filePath: filePath
    });
  } catch (error) {
    console.error('Error generating employee report:', error);
    res.status(500).json({ message: 'Error generating employee report', error: error.message });
  }
};

// @desc    Generate financial report
// @route   POST /api/reports/financial
// @access  Private
exports.generateFinancialReport = async (req, res) => {
  try {
    const { startDate, endDate, generatedBy } = req.body;
    
    // Fetch all invoices from database
    let query = {};
    if (startDate || endDate) {
      query.visitDate = {};
      if (startDate) query.visitDate.$gte = new Date(startDate);
      if (endDate) query.visitDate.$lte = new Date(endDate);
    }
    
    const invoices = await Invoice.find(query).sort({ createdAt: -1 });
    
    // Calculate statistics
    const totalRevenue = invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0);
    const totalPaid = invoices.filter(i => i.paymentStatus === 'Paid')
      .reduce((sum, i) => sum + (i.totalAmount || 0), 0);
    const totalPending = invoices.filter(i => i.paymentStatus === 'Pending')
      .reduce((sum, i) => sum + (i.totalAmount || 0), 0);
    
    const statusStats = invoices.reduce((acc, i) => {
      acc[i.paymentStatus] = (acc[i.paymentStatus] || 0) + 1;
      return acc;
    }, {});
    
    const paymentMethodStats = invoices.reduce((acc, i) => {
      if (i.paymentMethod) {
        acc[i.paymentMethod] = (acc[i.paymentMethod] || 0) + 1;
      }
      return acc;
    }, {});
    
    // Generate PDF
    const pdfGen = new PDFGenerator();
    const doc = pdfGen.createDocument();
    
    pdfGen.addHeader(
      'Financial Report',
      `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
    );
    
    // Summary Section
    pdfGen.addSection('Report Summary');
    pdfGen.addSummaryBox([
      { label: 'Total Invoices', value: invoices.length },
      { label: 'Total Revenue', value: `Rs. ${totalRevenue.toLocaleString('en-IN')}` },
      { label: 'Total Paid', value: `Rs. ${totalPaid.toLocaleString('en-IN')}` },
      { label: 'Total Pending', value: `Rs. ${totalPending.toLocaleString('en-IN')}` },
      { label: 'Collection Rate', value: totalRevenue > 0 ? `${((totalPaid / totalRevenue) * 100).toFixed(1)}%` : '0%' }
    ]);
    
    // Invoice Details Table
    pdfGen.addSection('Invoice Details');
    const headers = ['Invoice ID', 'Patient Name', 'Visit Date', 'Amount', 'Payment Method', 'Status'];
    const rows = invoices.map(i => [
      i.invoiceId || '-',
      i.patientName || '-',
      i.visitDate ? new Date(i.visitDate).toLocaleDateString() : '-',
      i.totalAmount ? `Rs. ${i.totalAmount.toLocaleString('en-IN')}` : '-',
      i.paymentMethod || '-',
      i.paymentStatus || '-'
    ]);
    
    pdfGen.addTable(headers, rows, [70, 100, 70, 70, 90, 95]);
    
    pdfGen.addFooter(`Clinic Management System - Financial Report - Total Records: ${invoices.length}`);
    
    // Save PDF
    const fileName = `Financial_Report_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    
    if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
    }
    
    await pdfGen.saveToFile(filePath);
    
    // Save report metadata to database
    const report = await Report.create({
      reportType: 'Financial Reports',
      reportName: `Financial Report - ${new Date().toLocaleDateString()}`,
      startDate,
      endDate,
      generatedBy,
      data: { 
        totalInvoices: invoices.length,
        totalRevenue,
        totalPaid,
        totalPending,
        statusStats,
        paymentMethodStats
      },
      status: 'Generated',
      fileFormat: 'PDF',
      fileUrl: `/uploads/${fileName}`
    });
    
    res.status(201).json({ 
      message: 'Financial report generated successfully', 
      report,
      downloadUrl: `/uploads/${fileName}`,
      filePath: filePath
    });
  } catch (error) {
    console.error('Error generating financial report:', error);
    res.status(500).json({ message: 'Error generating financial report', error: error.message });
  }
};

// @desc    Generate payroll report
// @desc    Save payroll data
// @route   POST /api/reports/payroll/save
// @access  Private
exports.savePayroll = async (req, res) => {
  try {
    console.log('📝 Saving payroll data:', req.body);
    const payrollData = req.body;
    
    // Validate required fields
    if (!payrollData.employeeId || !payrollData.name || !payrollData.salary) {
      return res.status(400).json({ 
        message: 'Missing required fields: employeeId, name, and salary are required' 
      });
    }
    
    // Calculate total salary
    const totalSalary = parseFloat(payrollData.salary) - parseFloat(payrollData.deduction || 0);
    console.log(`💰 Calculated total salary: ${totalSalary}`);
    
    // Create payroll record
    const payroll = await Payroll.create({
      ...payrollData,
      totalSalary,
      status: 'Pending'
    });
    
    console.log('✅ Payroll saved successfully:', payroll._id);
    res.status(201).json({ 
      message: 'Payroll saved successfully', 
      payroll
    });
  } catch (error) {
    console.error('❌ Error saving payroll:', error);
    res.status(500).json({ message: 'Error saving payroll', error: error.message });
  }
};

// @desc    Generate payroll PDF report
// @route   POST /api/reports/payroll
// @access  Private
exports.generatePayrollReport = async (req, res) => {
  try {
    console.log('📄 Generating payroll report for:', req.body);
    const payrollData = req.body;
    
    // Validate required fields
    if (!payrollData.employeeId || !payrollData.name || !payrollData.salary) {
      return res.status(400).json({ 
        message: 'Missing required fields: employeeId, name, and salary are required' 
      });
    }
    
    // Calculate total salary
    const totalSalary = parseFloat(payrollData.salary) - parseFloat(payrollData.deduction || 0);
    console.log(`💰 Calculated total salary: ${totalSalary}`);
    
    // Generate PDF
    const pdfGen = new PDFGenerator();
    const doc = pdfGen.createDocument();
    
    pdfGen.addHeader(
      'Payroll Report',
      `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`
    );
    
    // Employee Information Section
    pdfGen.addSection('Employee Information');
    pdfGen.addKeyValue('Employee ID', payrollData.employeeId);
    pdfGen.addKeyValue('Name', payrollData.name);
    pdfGen.addKeyValue('Phone Number', payrollData.phone || 'N/A');
    pdfGen.addKeyValue('Email', payrollData.email || 'N/A');
    pdfGen.addKeyValue('Designation', payrollData.designation || 'N/A');
    pdfGen.addKeyValue('Role', payrollData.role || 'N/A');
    pdfGen.doc.moveDown(1);
    
    // Payroll Details Section
    pdfGen.addSection('Payroll Details');
    pdfGen.addKeyValue('Payroll Date', payrollData.payrollDate ? new Date(payrollData.payrollDate).toLocaleDateString() : 'N/A');
    pdfGen.addKeyValue('Payroll Month', payrollData.payrollMonth || 'N/A');
    pdfGen.addKeyValue('Payment Type', payrollData.paymentType);
    pdfGen.addKeyValue('Payment Transfer', payrollData.paymentTransfer);
    pdfGen.doc.moveDown(1);
    
    // Bank Details Section (if applicable)
    if (payrollData.bankName || payrollData.accountNumber) {
      pdfGen.addSection('Bank Details');
      pdfGen.addKeyValue('Bank Name', payrollData.bankName || 'N/A');
      pdfGen.addKeyValue('Account Number', payrollData.accountNumber || 'N/A');
      pdfGen.doc.moveDown(1);
    }
    
    // Salary Breakdown
    pdfGen.addSection('Salary Breakdown');
    pdfGen.addSummaryBox([
      { label: 'Base Salary', value: `Rs. ${parseFloat(payrollData.salary).toLocaleString('en-IN')}` },
      { label: 'Deduction', value: `Rs. ${parseFloat(payrollData.deduction || 0).toLocaleString('en-IN')}` },
      { label: 'Net Salary', value: `Rs. ${totalSalary.toLocaleString('en-IN')}` }
    ]);
    
    pdfGen.addFooter(`Clinic Management System - Payroll Report - Employee: ${payrollData.employeeId}`);
    
    // Save PDF
    const fileName = `Payroll_${payrollData.employeeId}_${Date.now()}.pdf`;
    const filePath = path.join(__dirname, '../uploads', fileName);
    
    if (!fs.existsSync(path.join(__dirname, '../uploads'))) {
      fs.mkdirSync(path.join(__dirname, '../uploads'), { recursive: true });
    }
    
    await pdfGen.saveToFile(filePath);
    console.log('📄 PDF saved to:', filePath);
    
    const pdfUrl = `/uploads/${fileName}`;
    
    // Save payroll data to database
    const payroll = await Payroll.create({
      ...payrollData,
      totalSalary,
      pdfReportUrl: pdfUrl,
      status: 'Completed'
    });
    console.log('💾 Payroll record saved:', payroll._id);
    
    // Save report metadata to database
    const report = await Report.create({
      reportType: 'Payroll Reports',
      reportName: `Payroll Report - ${payrollData.name} - ${payrollData.payrollMonth || new Date().toLocaleDateString()}`,
      generatedBy: req.body.generatedBy,
      data: payrollData,
      status: 'Generated',
      fileFormat: 'PDF',
      fileUrl: pdfUrl
    });
    console.log('📊 Report metadata saved:', report._id);
    
    console.log('✅ Payroll report generated successfully');
    res.status(201).json({ 
      message: 'Payroll report generated and saved successfully', 
      report,
      payroll,
      downloadUrl: pdfUrl,
      filePath: filePath
    });
  } catch (error) {
    console.error('❌ Error generating payroll report:', error);
    res.status(500).json({ message: 'Error generating payroll report', error: error.message });
  }
};

// @desc    Get user logs
// @route   GET /api/reports/user-logs
// @access  Private
exports.getUserLogs = async (req, res) => {
  try {
    const { email, role, action, startDate, endDate, limit = 50 } = req.query;
    
    let query = {};
    
    if (email) {
      query.email = { $regex: email, $options: 'i' };
    }
    
    if (role) {
      query.role = role;
    }
    
    if (action) {
      query.action = action;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const logs = await UserLog.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.json(logs);
  } catch (error) {
    console.error('Error fetching user logs:', error);
    res.status(500).json({ message: 'Error fetching user logs', error: error.message });
  }
};

// @desc    Create user log
// @route   POST /api/reports/user-logs
// @access  Private
exports.createUserLog = async (req, res) => {
  try {
    const {
      email,
      userId,
      role,
      action,
      ipAddress,
      userAgent,
      browser,
      device,
      os,
      location,
      status,
      errorMessage
    } = req.body;
    
    const log = await UserLog.create({
      email,
      userId,
      role,
      action,
      ipAddress,
      userAgent,
      browser,
      device,
      os,
      location,
      status,
      errorMessage
    });
    
    res.status(201).json({ message: 'User log created successfully', log });
  } catch (error) {
    console.error('Error creating user log:', error);
    res.status(500).json({ message: 'Error creating user log', error: error.message });
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    
    await report.deleteOne();
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({ message: 'Error deleting report', error: error.message });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    console.log('📊 Fetching dashboard statistics...');
    
    // Fetch counts from database in parallel for better performance
    const [totalPatients, totalAppointments, totalDoctors] = await Promise.all([
      Patient.countDocuments(),
      Appointment.countDocuments(),
      Doctor.countDocuments()
    ]);
    
    console.log(`✅ Dashboard Stats - Patients: ${totalPatients}, Appointments: ${totalAppointments}, Doctors: ${totalDoctors}`);
    
    res.json({
      totalPatients,
      totalAppointments,
      totalDoctors
    });
  } catch (error) {
    console.error('❌ Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching dashboard statistics', error: error.message });
  }
};

// @desc    Get report statistics
// @route   GET /api/reports/stats
// @access  Private
exports.getReportStats = async (req, res) => {
  try {
    const totalReports = await Report.countDocuments();
    const generatedReports = await Report.countDocuments({ status: 'Generated' });
    const pendingReports = await Report.countDocuments({ status: 'Pending' });
    const failedReports = await Report.countDocuments({ status: 'Failed' });
    
    const reportsByType = await Report.aggregate([
      {
        $group: {
          _id: '$reportType',
          count: { $sum: 1 }
        }
      }
    ]);
    
    const recentReports = await Report.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('reportId reportName reportType status createdAt');
    
    res.json({
      totalReports,
      generatedReports,
      pendingReports,
      failedReports,
      reportsByType,
      recentReports
    });
  } catch (error) {
    console.error('Error fetching report stats:', error);
    res.status(500).json({ message: 'Error fetching report statistics', error: error.message });
  }
};
