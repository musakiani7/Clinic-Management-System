import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './Dashboard.css';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Financial state
  const [financialTab, setFinancialTab] = useState('income');
  const [incomeRecords, setIncomeRecords] = useState([]);
  const [expenseRecords, setExpenseRecords] = useState([]);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [incomeForm, setIncomeForm] = useState({
    head: '',
    name: '',
    invoiceNumber: '',
    date: '',
    amount: '',
    document: null,
    description: ''
  });
  const [expenseForm, setExpenseForm] = useState({
    head: '',
    name: '',
    invoiceNumber: '',
    date: '',
    amount: '',
    document: null,
    description: ''
  });

  // Employee state
  const [employees, setEmployees] = useState([]);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [employeeForm, setEmployeeForm] = useState({
    employeeId: '',
    name: '',
    department: '',
    designation: '',
    salary: '',
    joiningDate: '',
    phone: '',
    email: '',
    address: ''
  });
  const [employeeSearch, setEmployeeSearch] = useState('');

  // Doctor state
  const [doctors, setDoctors] = useState([]);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState({
    doctorId: '',
    name: '',
    specialization: '',
    qualification: '',
    experience: '',
    consultationFee: '',
    phone: '',
    email: '',
    address: '',
    schedule: ''
  });
  const [doctorSearch, setDoctorSearch] = useState('');

  // Patient state
  const [patients, setPatients] = useState([]);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [patientForm, setPatientForm] = useState({
    patientId: '',
    name: '',
    age: '',
    gender: '',
    bloodGroup: '',
    phone: '',
    email: '',
    address: '',
    emergencyContact: '',
    medicalHistory: ''
  });
  const [patientSearch, setPatientSearch] = useState('');

  // Invoice state
  const [invoices, setInvoices] = useState([]);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    doctorName: '',
    visitDate: '',
    visitTime: '',
    diseases: '',
    purposeOfVisit: '',
    subtotal: '',
    discount: '',
    tax: '',
    paymentStatus: 'Pending',
    paymentMethod: 'Cash',
    pendingAmount: '',
    notes: ''
  });
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [invoiceServices, setInvoiceServices] = useState([]);

  // Prescription state
  const [prescriptions, setPrescriptions] = useState([]);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    patientName: '',
    patientAge: '',
    patientGender: '',
    doctorName: '',
    visitDate: '',
    diagnosis: '',
    medications: '',
    dosage: '',
    instructions: '',
    duration: ''
  });
  const [prescriptionSearch, setPrescriptionSearch] = useState('');

  // Appointment state
  const [appointments, setAppointments] = useState([]);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [appointmentForm, setAppointmentForm] = useState({
    appointmentId: '',
    patientName: '',
    phone: '',
    email: '',
    doctorName: '',
    date: '',
    time: '',
    reason: '',
    status: 'Scheduled',
    notes: ''
  });
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('All Status');

  // Services state
  const [services, setServices] = useState([]);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    serviceName: '',
    tax: '',
    price: '',
    description: '',
    serviceModel: ''
  });
  const [serviceSearch, setServiceSearch] = useState('');

  // Reports state
  const [reportFilters, setReportFilters] = useState({
    startDate: '',
    endDate: '',
    reportType: 'All Reports'
  });
  const [userLogs, setUserLogs] = useState([]);
  const [reportLoading, setReportLoading] = useState(false);

  // Payroll state
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [payrollForm, setPayrollForm] = useState({
    employeeId: '',
    name: '',
    phone: '',
    email: '',
    designation: '',
    role: '',
    payrollDate: '',
    payrollMonth: '',
    salary: '',
    deduction: '',
    paymentType: 'Bank Transfer',
    paymentTransfer: 'Bank Transfer',
    bankName: '',
    accountNumber: '',
    totalSalary: ''
  });

  // Settings state
  const [settings, setSettings] = useState({
    hospitalName: '',
    phoneNumber: '',
    address: '',
    email: '',
    hospitalCode: '',
    language: 'English',
    timezone: 'UTC',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12 Hour',
    currency: 'PKR',
    currencySymbol: 'Rs.',
    creditLimit: '',
    doctorRestrictionMode: 'None',
    emailNotifications: true,
    appointmentReminders: true,
    superadminVisibility: true
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [roles, setRoles] = useState([]);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: []
  });

  // Add data-label attributes to table cells for mobile responsive view
  useEffect(() => {
    const addTableLabels = () => {
      const tables = document.querySelectorAll('.financial-table');
      tables.forEach(table => {
        const headers = Array.from(table.querySelectorAll('thead th'));
        const rows = table.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
          const cells = Array.from(row.querySelectorAll('td'));
          cells.forEach((cell, index) => {
            if (headers[index] && !cell.hasAttribute('data-label')) {
              cell.setAttribute('data-label', headers[index].textContent.trim());
            }
          });
        });
      });
    };

    // Run after a short delay to ensure tables are rendered
    const timer = setTimeout(addTableLabels, 100);
    
    // Also run when activeTab changes
    addTableLabels();

    return () => clearTimeout(timer);
  }, [activeTab, patients, doctors, employees, appointments, incomeRecords, expenseRecords, invoices, prescriptions, services]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === 'financial') {
      loadFinancialData();
    } else if (activeTab === 'employees') {
      loadEmployees();
    } else if (activeTab === 'doctors') {
      loadDoctors();
    } else if (activeTab === 'patients') {
      loadPatients();
    } else if (activeTab === 'appointments') {
      loadAppointments();
      loadDoctors();
      loadPatients();
    } else if (activeTab === 'invoices') {
      loadInvoices();
      loadServices(); // Load services for invoice creation
    } else if (activeTab === 'prescriptions') {
      loadPrescriptions();
    } else if (activeTab === 'services') {
      loadServices();
    } else if (activeTab === 'settings') {
      loadSettings();
    } else if (activeTab === 'reports') {
      loadUserLogs(); // Load user logs for reports section
    }
  }, [activeTab]);

  const loadDashboardData = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFinancialData = async () => {
    try {
      const [incomeData, expenseData] = await Promise.all([
        api.getIncomes(),
        api.getExpenses()
      ]);
      setIncomeRecords(incomeData || []);
      setExpenseRecords(expenseData || []);
    } catch (error) {
      console.error('Failed to load financial data:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size should not exceed 2MB');
          return (
            <div className="dashboard-container">
              <aside className="sidebar"> ... </aside>
              {/* Main Content */}
              <main className="main-content"> ... </main>
            </div>
          );
      }
      
      setProfilePicture(file);
      
      // Create preview and upload to backend
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result;
        setProfilePicturePreview(base64Image);
        
        try {
          // Upload to backend
          await api.uploadProfilePicture({ profilePicture: base64Image });
          console.log('✅ Profile picture uploaded to database');
        } catch (error) {
          console.error('❌ Failed to upload profile picture:', error);
          toast.error('❌ Failed to upload profile picture. Please try again.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveProfilePicture = async () => {
    try {
      // Remove from backend
      await api.removeProfilePicture();
      
      setProfilePicture(null);
      setProfilePicturePreview(null);
      
      // Reset file input
      const fileInput = document.getElementById('profilePictureInput');
      if (fileInput) {
        fileInput.value = '';
      }
      
      console.log('✅ Profile picture removed from database');
    } catch (error) {
      console.error('❌ Failed to remove profile picture:', error);
      toast.error('❌ Failed to remove profile picture. Please try again.');
    }
  };

  // Load profile picture from backend on mount
  useEffect(() => {
    const loadProfilePicture = async () => {
      try {
        const response = await api.getSettings();
        if (response.success && response.data.profilePicture) {
          setProfilePicturePreview(response.data.profilePicture);
          console.log('✅ Profile picture loaded from database');
        }
      } catch (error) {
        console.error('❌ Failed to load profile picture:', error);
      }
    };
    
    loadProfilePicture();
  }, []);

  // Financial handlers
  const handleIncomeSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!incomeForm.head || !incomeForm.name || !incomeForm.date || !incomeForm.amount) {
        alert('Please fill in all required fields (Head, Name, Date, Amount)');
        return;
      }

      const incomeData = {
        head: incomeForm.head,
        name: incomeForm.name,
        invoiceNumber: incomeForm.invoiceNumber,
        date: incomeForm.date,
        amount: parseFloat(incomeForm.amount),
        document: incomeForm.document ? incomeForm.document.name : '',
        description: incomeForm.description
      };

      console.log('Submitting income data:', incomeData);
      const response = await api.createIncome(incomeData);
      console.log('Income created successfully:', response);

      setShowIncomeModal(false);
      setIncomeForm({
        head: '',
        name: '',
        invoiceNumber: '',
        date: '',
        amount: '',
        document: null,
        description: ''
      });
      loadFinancialData();
      toast.success('Income record added successfully!');
    } catch (error) {
      console.error('Failed to add income:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to add income record';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate required fields
      if (!expenseForm.head || !expenseForm.name || !expenseForm.date || !expenseForm.amount) {
        toast.error('Please fill in all required fields (Head, Name, Date, Amount)');
        return;
      }

      const expenseData = {
        head: expenseForm.head,
        name: expenseForm.name,
        invoiceNumber: expenseForm.invoiceNumber,
        date: expenseForm.date,
        amount: parseFloat(expenseForm.amount),
        document: expenseForm.document ? expenseForm.document.name : '',
        description: expenseForm.description
      };

      console.log('Submitting expense data:', expenseData);
      const response = await api.createExpense(expenseData);
      console.log('Expense created successfully:', response);

      setShowExpenseModal(false);
      setExpenseForm({
        head: '',
        name: '',
        invoiceNumber: '',
        date: '',
        amount: '',
        document: null,
        description: ''
      });
      loadFinancialData();
      toast.success('Expense record added successfully!');
    } catch (error) {
      console.error('Failed to add expense:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to add expense record';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleDeleteIncome = async (id) => {
    if (window.confirm('Are you sure you want to delete this income record?')) {
      try {
        await api.deleteIncome(id);
        loadFinancialData();
        toast.success('Income record deleted successfully!');
      } catch (error) {
        console.error('Failed to delete income:', error);
        toast.error('Failed to delete income record');
      }
    }
  };

  const handleDeleteExpense = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense record?')) {
      try {
        await api.deleteExpense(id);
        loadFinancialData();
        toast.success('Expense record deleted successfully!');
      } catch (error) {
        console.error('Failed to delete expense:', error);
        toast.error('Failed to delete expense record');
      }
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const data = financialTab === 'income' ? incomeRecords : expenseRecords;
    const title = financialTab === 'income' ? 'Income Records' : 'Expense Records';

    doc.setFontSize(18);
    doc.text(title, 14, 22);
    
    const tableData = data.map(record => [
      record.head || '',
      record.name || '',
      record.invoiceNumber || '',
      new Date(record.date).toLocaleDateString(),
      `Rs. ${record.amount || 0}`,
      record.description || ''
    ]);

    doc.autoTable({
      head: [['Head', 'Name', 'Invoice #', 'Date', 'Amount', 'Description']],
      body: tableData,
      startY: 30
    });

    doc.save(`${title.toLowerCase().replace(' ', '-')}.pdf`);
  };

  const exportToCSV = () => {
    const data = financialTab === 'income' ? incomeRecords : expenseRecords;
    const title = financialTab === 'income' ? 'income' : 'expenses';

    const headers = ['Head', 'Name', 'Invoice #', 'Date', 'Amount (Rs.)', 'Description'];
    const rows = data.map(record => [
      record.head || '',
      record.name || '',
      record.invoiceNumber || '',
      new Date(record.date).toLocaleDateString(),
      record.amount || 0,
      record.description || ''
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}-records.csv`;
    a.click();
  };

  const exportToExcel = () => {
    const data = financialTab === 'income' ? incomeRecords : expenseRecords;
    const title = financialTab === 'income' ? 'income' : 'expenses';

    const headers = ['Head', 'Name', 'Invoice #', 'Date', 'Amount (Rs.)', 'Description'];
    const rows = data.map(record => [
      record.head || '',
      record.name || '',
      record.invoiceNumber || '',
      new Date(record.date).toLocaleDateString(),
      record.amount || 0,
      record.description || ''
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}-records.xls`;
    a.click();
  };

  // Employee handlers
  const loadEmployees = async () => {
    try {
      console.log('Loading employees...');
      const response = await api.getEmployees();
      setEmployees(response.data || []);
      console.log('Employees loaded:', response.data?.length || 0);
    } catch (error) {
      console.error('Failed to load employees:', error);
    }
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();
    
    if (!employeeForm.employeeId || !employeeForm.name || !employeeForm.department || !employeeForm.designation || !employeeForm.salary || !employeeForm.joiningDate) {
      alert('Please fill in all required fields (Employee ID, Name, Department, Designation, Salary, Joining Date)');
      return;
    }

    try {
      const employeeData = {
        employeeId: employeeForm.employeeId,
        name: employeeForm.name,
        department: employeeForm.department,
        designation: employeeForm.designation,
        salary: parseFloat(employeeForm.salary),
        joiningDate: employeeForm.joiningDate,
        phone: employeeForm.phone,
        email: employeeForm.email,
        address: employeeForm.address
      };

      if (editingEmployee) {
        // Update existing employee
        console.log('Updating employee:', editingEmployee._id);
        await api.updateEmployee(editingEmployee._id, employeeData);
        toast.success('Employee updated successfully!');
      } else {
        // Add new employee
        console.log('Creating new employee:', employeeData);
        await api.createEmployee(employeeData);
        toast.success('Employee added successfully!');
      }

      setShowEmployeeModal(false);
      setEditingEmployee(null);
      setEmployeeForm({
        employeeId: '',
        name: '',
        department: '',
        designation: '',
        salary: '',
        joiningDate: '',
        phone: '',
        email: '',
        address: ''
      });
      loadEmployees();
    } catch (error) {
      console.error('Failed to save employee:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save employee';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      employeeId: employee.employeeId || '',
      name: employee.name,
      department: employee.department,
      designation: employee.designation,
      salary: employee.salary,
      joiningDate: employee.joiningDate ? employee.joiningDate.split('T')[0] : '',
      phone: employee.phone || '',
      email: employee.email || '',
      address: employee.address || ''
    });
    setShowEmployeeModal(true);
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await api.deleteEmployee(id);
        loadEmployees();
        toast.success('Employee deleted successfully!');
      } catch (error) {
        console.error('Failed to delete employee:', error);
        toast.error('Failed to delete employee');
      }
    }
  };

  const exportEmployeesToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Employee Records', 14, 22);
    
    const tableData = filteredEmployees.map(emp => [
      emp.employeeId,
      emp.name,
      emp.department,
      emp.designation,
      `Rs. ${emp.salary.toLocaleString('en-IN')}`,
      new Date(emp.joiningDate).toLocaleDateString(),
      emp.phone,
      emp.email
    ]);

    doc.autoTable({
      startY: 30,
      head: [['ID', 'Name', 'Department', 'Designation', 'Salary', 'Joining Date', 'Phone', 'Email']],
      body: tableData,
    });

    doc.save('employees.pdf');
  };

  const exportEmployeesToCSV = () => {
    const headers = ['Employee ID', 'Name', 'Department', 'Designation', 'Salary', 'Joining Date', 'Phone', 'Email'];
    const rows = filteredEmployees.map(emp => [
      emp.employeeId,
      emp.name,
      emp.department,
      emp.designation,
      emp.salary,
      new Date(emp.joiningDate).toLocaleDateString(),
      emp.phone,
      emp.email
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees.csv';
    a.click();
  };

  const exportEmployeesToExcel = () => {
    const headers = ['Employee ID', 'Name', 'Department', 'Designation', 'Salary', 'Joining Date', 'Phone', 'Email'];
    const rows = filteredEmployees.map(emp => [
      emp.employeeId,
      emp.name,
      emp.department,
      emp.designation,
      emp.salary,
      new Date(emp.joiningDate).toLocaleDateString(),
      emp.phone,
      emp.email
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees.xls';
    a.click();
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
    emp.employeeId?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
    emp.department?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
    emp.designation?.toLowerCase().includes(employeeSearch.toLowerCase())
  );

  // Doctor handlers
  const loadDoctors = async () => {
    try {
      console.log('Loading doctors...');
      const response = await api.getDoctors();
      const doctorsData = response.data?.data || response.data || [];
      setDoctors(doctorsData);
      console.log('Doctors loaded:', doctorsData.length);
    } catch (error) {
      console.error('Failed to load doctors:', error);
    }
  };

  const handleDoctorSubmit = async (e) => {
    e.preventDefault();
    
    if (!doctorForm.name || !doctorForm.specialization || !doctorForm.qualification || !doctorForm.consultationFee) {
      alert('Please fill in all required fields (Name, Specialization, Qualification, Consultation Fee)');
      return;
    }

    if (!editingDoctor && !doctorForm.doctorId) {
      alert('Please provide a Doctor ID');
      return;
    }

    try {
      const doctorData = {
        doctorId: doctorForm.doctorId,
        name: doctorForm.name,
        specialization: doctorForm.specialization,
        qualification: doctorForm.qualification,
        experience: parseInt(doctorForm.experience) || 0,
        consultationFee: parseFloat(doctorForm.consultationFee),
        phone: doctorForm.phone,
        email: doctorForm.email,
        address: doctorForm.address,
        schedule: doctorForm.schedule
      };

      if (editingDoctor) {
        console.log('Updating doctor:', editingDoctor._id);
        await api.updateDoctor(editingDoctor._id, doctorData);
        toast.success('Doctor updated successfully!');
      } else {
        console.log('Creating new doctor:', doctorData);
        await api.createDoctor(doctorData);
        toast.success('Doctor added successfully!');
      }

      setShowDoctorModal(false);
      setEditingDoctor(null);
      setDoctorForm({
        doctorId: '',
        name: '',
        specialization: '',
        qualification: '',
        experience: '',
        consultationFee: '',
        phone: '',
        email: '',
        address: '',
        schedule: ''
      });
      loadDoctors();
    } catch (error) {
      console.error('Failed to save doctor:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save doctor';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditDoctor = (doctor) => {
    setEditingDoctor(doctor);
    setDoctorForm({
      doctorId: doctor.doctorId || '',
      name: doctor.name,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience || '',
      consultationFee: doctor.consultationFee,
      phone: doctor.phone || '',
      email: doctor.email || '',
      address: doctor.address || '',
      schedule: doctor.schedule || ''
    });
    setShowDoctorModal(true);
  };


  const handleDeleteDoctor = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await api.deleteDoctor(id);
        loadDoctors();
        toast.success('Doctor deleted successfully!');
      } catch (error) {
        console.error('Failed to delete doctor:', error);
        toast.error('Failed to delete doctor');
      }
    }
  };

  const exportDoctorsToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Doctor Records', 14, 22);
    
    const tableData = filteredDoctors.map(doc => [
      doc.doctorId || doc._id,
      doc.name,
      doc.specialization,
      doc.qualification,
      `${doc.experience || 0} years`,
      `Rs. ${doc.consultationFee?.toLocaleString()}`,
      doc.phone,
      doc.email
    ]);

    doc.autoTable({
      startY: 30,
      head: [['ID', 'Name', 'Specialization', 'Qualification', 'Experience', 'Fee', 'Phone', 'Email']],
      body: tableData,
    });

    doc.save('doctors.pdf');
  };

  const exportDoctorsToCSV = () => {
    const headers = ['Doctor ID', 'Name', 'Specialization', 'Qualification', 'Experience', 'Consultation Fee', 'Phone', 'Email'];
    const rows = filteredDoctors.map(doc => [
      doc.doctorId || doc._id,
      doc.name,
      doc.specialization,
      doc.qualification,
      `${doc.experience || 0} years`,
      doc.consultationFee,
      doc.phone,
      doc.email
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doctors.csv';
    a.click();
  };

  const exportDoctorsToExcel = () => {
    const headers = ['Doctor ID', 'Name', 'Specialization', 'Qualification', 'Experience', 'Consultation Fee', 'Phone', 'Email'];
    const rows = filteredDoctors.map(doc => [
      doc.doctorId || doc._id,
      doc.name,
      doc.specialization,
      doc.qualification,
      `${doc.experience || 0} years`,
      doc.consultationFee,
      doc.phone,
      doc.email
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doctors.xls';
    a.click();
  };

  const filteredDoctors = doctors.filter(doc =>
    doc.name?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    doc.doctorId?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    doc.specialization?.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    doc.qualification?.toLowerCase().includes(doctorSearch.toLowerCase())
  );

  // Patient handlers
  const loadPatients = async () => {
    try {
      console.log('Loading patients...');
      const response = await api.getPatients();
      const patientsData = response.data?.data || response.data || [];
      setPatients(patientsData);
      console.log('Patients loaded:', patientsData.length);
    } catch (error) {
      console.error('Failed to load patients:', error);
    }
  };

  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    
    if (!patientForm.name || !patientForm.age || !patientForm.gender || !patientForm.phone) {
      alert('Please fill in all required fields (Name, Age, Gender, Phone)');
      return;
    }

    if (!editingPatient && !patientForm.patientId) {
      alert('Please provide a Patient ID');
      return;
    }

    try {
      const patientData = {
        patientId: patientForm.patientId,
        name: patientForm.name,
        age: parseInt(patientForm.age),
        gender: patientForm.gender,
        bloodGroup: patientForm.bloodGroup,
        phone: patientForm.phone,
        email: patientForm.email,
        address: patientForm.address,
        emergencyContact: patientForm.emergencyContact,
        medicalHistory: patientForm.medicalHistory
      };

      if (editingPatient) {
        console.log('Updating patient:', editingPatient._id);
        await api.updatePatient(editingPatient._id, patientData);
        toast.success('Patient updated successfully!');
      } else {
        console.log('Creating new patient:', patientData);
        await api.createPatient(patientData);
        toast.success('Patient added successfully!');
      }

      setShowPatientModal(false);
      setEditingPatient(null);
      setPatientForm({
        patientId: '',
        name: '',
        age: '',
        gender: '',
        bloodGroup: '',
        phone: '',
        email: '',
        address: '',
        emergencyContact: '',
        medicalHistory: ''
      });
      loadPatients();
    } catch (error) {
      console.error('Failed to save patient:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save patient';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditPatient = (patient) => {
    setEditingPatient(patient);
    setPatientForm({
      patientId: patient.patientId || '',
      name: patient.name,
      age: patient.age || '',
      gender: patient.gender,
      bloodGroup: patient.bloodGroup || '',
      phone: patient.phone || '',
      email: patient.email || '',
      address: patient.address || '',
      emergencyContact: patient.emergencyContact || '',
      medicalHistory: patient.medicalHistory || ''
    });
    setShowPatientModal(true);
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await api.deletePatient(id);
        loadPatients();
        toast.success('Patient deleted successfully!');
      } catch (error) {
        console.error('Failed to delete patient:', error);
        toast.error('Failed to delete patient');
      }
    }
  };

  const exportPatientsToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Patient Records', 14, 22);
    
    const tableData = filteredPatients.map(patient => [
      patient.patientId || patient._id,
      patient.name,
      patient.age,
      patient.gender,
      patient.bloodGroup || '-',
      patient.phone,
      patient.email || '-'
    ]);

    doc.autoTable({
      startY: 30,
      head: [['ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Phone', 'Email']],
      body: tableData,
    });

    doc.save('patients.pdf');
  };

  const exportPatientsToCSV = () => {
    const headers = ['Patient ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Phone', 'Email', 'Address'];
    const rows = filteredPatients.map(patient => [
      patient.patientId || patient._id,
      patient.name,
      patient.age,
      patient.gender,
      patient.bloodGroup || '-',
      patient.phone,
      patient.email || '-',
      patient.address || '-'
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'patients.csv';
    a.click();
  };

  const exportPatientsToExcel = () => {
    const headers = ['Patient ID', 'Name', 'Age', 'Gender', 'Blood Group', 'Phone', 'Email', 'Address'];
    const rows = filteredPatients.map(patient => [
      patient.patientId || patient._id,
      patient.name,
      patient.age,
      patient.gender,
      patient.bloodGroup || '-',
      patient.phone,
      patient.email || '-',
      patient.address || '-'
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'patients.xls';
    a.click();
  };

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.patientId?.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.phone?.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.email?.toLowerCase().includes(patientSearch.toLowerCase())
  );

  // Appointment Functions
  const loadAppointments = async () => {
    try {
      console.log('📥 Loading appointments...');
      const response = await api.getAppointments();
      console.log('✅ Appointments API response:', response);
      console.log('🔍 Is Array?', Array.isArray(response));
      
      // The axios interceptor already returns response.data, so response is the array directly
      const appointmentsData = Array.isArray(response) ? response : (Array.isArray(response?.data) ? response.data : []);
      
      setAppointments(appointmentsData);
      console.log(`✅ Loaded ${appointmentsData.length} appointments:`, appointmentsData);
    } catch (error) {
      console.error('❌ Failed to load appointments:', error);
      console.error('Error details:', error?.message || error);
      setAppointments([]); // Set empty array on error
    }
  };

  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();
    
    if (!appointmentForm.patientName || !appointmentForm.doctorName || !appointmentForm.date || !appointmentForm.time) {
      alert('Please fill in all required fields (Patient Name, Doctor Name, Date, Time)');
      return;
    }

    // Validate appointmentId when creating new appointment
    if (!editingAppointment && appointmentForm.appointmentId) {
      const existingAppointment = appointments.find(a => a.appointmentId === appointmentForm.appointmentId);
      if (existingAppointment) {
        alert('Appointment ID already exists. Please use a different ID.');
        return;
      }
    }

    try {
      const appointmentData = {
        patientName: appointmentForm.patientName,
        phone: appointmentForm.phone,
        email: appointmentForm.email,
        doctorName: appointmentForm.doctorName,
        date: appointmentForm.date,
        time: appointmentForm.time,
        reason: appointmentForm.reason,
        status: appointmentForm.status,
        notes: appointmentForm.notes
      };

      // Include appointmentId only when creating new appointment
      if (!editingAppointment && appointmentForm.appointmentId) {
        appointmentData.appointmentId = appointmentForm.appointmentId;
      }

      if (editingAppointment) {
        console.log('Updating appointment:', editingAppointment._id);
        await api.updateAppointment(editingAppointment._id, appointmentData);
      toast.success('Appointment updated successfully!');
      } else {
        console.log('Creating new appointment:', appointmentData);
        await api.createAppointment(appointmentData);
        toast.success('Appointment created successfully!');
      }

      setShowAppointmentModal(false);
      setEditingAppointment(null);
      setAppointmentForm({
        appointmentId: '',
        patientName: '',
        phone: '',
        email: '',
        doctorName: '',
        date: '',
        time: '',
        reason: '',
        status: 'Scheduled',
        notes: ''
      });
      loadAppointments();
    } catch (error) {
      console.error('Failed to save appointment:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save appointment';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setAppointmentForm({
      appointmentId: appointment.appointmentId || '',
      patientName: appointment.patientName,
      phone: appointment.phone || '',
      email: appointment.email || '',
      doctorName: appointment.doctorName,
      date: appointment.date?.split('T')[0] || '',
      time: appointment.time || '',
      reason: appointment.reason || '',
      status: appointment.status || 'Scheduled',
      notes: appointment.notes || ''
    });
    setShowAppointmentModal(true);
  };

  const handleDownloadAppointment = (appointment) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(102, 126, 234);
    doc.text('APPOINTMENT DETAILS', 105, 20, { align: 'center' });
    
    // Appointment ID
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Appointment ID: ${appointment.appointmentId || `APT${appointment._id?.slice(-4)}`}`, 14, 35);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 42);
    
    // Patient Information
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Patient Information', 14, 55);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const patientName = appointment.patientName || `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim();
    doc.text(`Name: ${patientName}`, 14, 63);
    doc.text(`Phone: ${appointment.phone || 'N/A'}`, 14, 70);
    doc.text(`Email: ${appointment.email || 'N/A'}`, 14, 77);
    
    // Appointment Details
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Appointment Details', 14, 90);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const appointmentDate = appointment.date || appointment.appointmentDate;
    doc.text(`Doctor: ${appointment.doctorName || appointment.specialty || 'N/A'}`, 14, 98);
    doc.text(`Date: ${appointmentDate ? new Date(appointmentDate).toLocaleDateString() : 'N/A'}`, 14, 105);
    doc.text(`Time: ${appointment.time || appointment.appointmentTime || 'N/A'}`, 14, 112);
    doc.text(`Status: ${appointment.status || 'N/A'}`, 14, 119);
    
    // Reason
    let yPos = 132;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Reason for Visit', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const reasonLines = doc.splitTextToSize(appointment.reason || 'N/A', 180);
    doc.text(reasonLines, 14, yPos + 8);
    
    // Notes
    yPos = yPos + 8 + (reasonLines.length * 7) + 10;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Notes', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const notesLines = doc.splitTextToSize(appointment.notes || 'N/A', 180);
    doc.text(notesLines, 14, yPos + 8);
    
    // Footer
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated appointment confirmation.', 105, 280, { align: 'center' });
    
    // Save PDF
    doc.save(`Appointment_${appointment.appointmentId || appointment._id}.pdf`);
  };

  const handleDeleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await api.deleteAppointment(id);
        loadAppointments();
        toast.success('Appointment deleted successfully!');
      } catch (error) {
        console.error('Failed to delete appointment:', error);
        toast.error('Failed to delete appointment');
      }
    }
  };

  const exportAppointmentsToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Appointment Records', 14, 22);
    
    const tableData = filteredAppointments.map(appointment => [
      appointment.appointmentId || appointment._id,
      appointment.patientName,
      appointment.doctorName,
      new Date(appointment.date).toLocaleDateString(),
      appointment.time,
      appointment.status
    ]);

    doc.autoTable({
      startY: 30,
      head: [['ID', 'Patient', 'Doctor', 'Date', 'Time', 'Status']],
      body: tableData,
    });

    doc.save('appointments.pdf');
  };

  const exportAppointmentsToCSV = () => {
    const headers = ['Appointment ID', 'Patient Name', 'Doctor Name', 'Date', 'Time', 'Reason', 'Status', 'Notes'];
    const rows = filteredAppointments.map(appointment => [
      appointment.appointmentId || appointment._id,
      appointment.patientName,
      appointment.doctorName,
      new Date(appointment.date).toLocaleDateString(),
      appointment.time,
      appointment.reason || '-',
      appointment.status,
      appointment.notes || '-'
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointments.csv';
    a.click();
  };

  const exportAppointmentsToExcel = () => {
    const headers = ['Appointment ID', 'Patient Name', 'Doctor Name', 'Date', 'Time', 'Reason', 'Status', 'Notes'];
    const rows = filteredAppointments.map(appointment => [
      appointment.appointmentId || appointment._id,
      appointment.patientName,
      appointment.doctorName,
      new Date(appointment.date).toLocaleDateString(),
      appointment.time,
      appointment.reason || '-',
      appointment.status,
      appointment.notes || '-'
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointments.xls';
    a.click();
  };

  const filteredAppointments = appointments.filter(appointment => {
    // Filter by status
    if (appointmentStatusFilter !== 'All Status') {
      if (appointment.status !== appointmentStatusFilter) {
        return false;
      }
    }
    
    // Filter by search term
    if (appointmentSearch) {
      const searchLower = appointmentSearch.toLowerCase();
      const patientName = (appointment.patientName || `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim()).toLowerCase();
      const doctorName = (appointment.doctorName || '').toLowerCase();
      const appointmentId = (appointment.appointmentId || '').toLowerCase();
      const phone = (appointment.phone || '').toLowerCase();
      
      if (!patientName.includes(searchLower) && 
          !doctorName.includes(searchLower) && 
          !appointmentId.includes(searchLower) &&
          !phone.includes(searchLower)) {
        return false;
      }
    }
    
    return true;
  });
  
  // Debug logging for appointments
  if (activeTab === 'appointments') {
    console.log('🔍 Appointments State:', appointments.length, 'appointments');
    console.log('🔍 Filtered Appointments:', filteredAppointments.length, 'appointments');
    console.log('🔍 Current Filter Status:', appointmentStatusFilter);
    console.log('🔍 Current Search:', appointmentSearch);
  }

  // Invoice Functions
  const loadInvoices = async () => {
    try {
      console.log('Loading invoices...');
      const response = await api.getInvoices();
      setInvoices(response.data || []);
      console.log('Invoices loaded:', response.data?.length || 0);
    } catch (error) {
      console.error('Failed to load invoices:', error);
    }
  };

  const handleInvoiceSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!invoiceForm.patientName || !invoiceForm.patientEmail || !invoiceForm.patientPhone) {
      alert('Please fill in all required patient fields');
      return;
    }

    if (!invoiceForm.visitDate || !invoiceForm.visitTime) {
      alert('Please fill in visit date and time');
      return;
    }

    if (!invoiceForm.doctorName) {
      alert('Please enter doctor name');
      return;
    }

    if (!invoiceForm.diseases || !invoiceForm.purposeOfVisit) {
      alert('Please fill in medical information');
      return;
    }

    if (invoiceServices.length === 0) {
      alert('Please add at least one service to the invoice');
      return;
    }

    // Check if all services are selected
    const invalidServices = invoiceServices.filter(s => !s.serviceName || s.price <= 0);
    if (invalidServices.length > 0) {
      alert('Please select valid services and ensure prices are greater than 0');
      return;
    }

    // Validate pending amount if payment status is Pending
    if (invoiceForm.paymentStatus === 'Pending' && (!invoiceForm.pendingAmount || parseFloat(invoiceForm.pendingAmount) <= 0)) {
      alert('Please enter a valid pending payment amount');
      return;
    }

    try {
      const subtotal = invoiceServices.reduce((sum, s) => sum + (s.price * s.quantity), 0);
      const totalDiscount = invoiceServices.reduce((sum, s) => sum + (s.discount || 0), 0);
      const taxAmount = parseFloat(invoiceForm.tax) || 0;
      const totalAmount = subtotal - totalDiscount + taxAmount;

      const invoiceData = {
        patientName: invoiceForm.patientName,
        patientEmail: invoiceForm.patientEmail,
        patientPhone: invoiceForm.patientPhone,
        doctorName: invoiceForm.doctorName,
        visitDate: invoiceForm.visitDate,
        visitTime: invoiceForm.visitTime,
        diseases: invoiceForm.diseases,
        purposeOfVisit: invoiceForm.purposeOfVisit,
        services: invoiceServices,
        subtotal: subtotal,
        discount: totalDiscount,
        tax: taxAmount,
        totalAmount: totalAmount,
        paymentStatus: invoiceForm.paymentStatus,
        paymentMethod: invoiceForm.paymentMethod,
        pendingAmount: invoiceForm.paymentStatus === 'Pending' ? parseFloat(invoiceForm.pendingAmount) : 0,
        notes: invoiceForm.notes
      };

      if (editingInvoice) {
        console.log('Updating invoice:', editingInvoice._id);
        await api.updateInvoice(editingInvoice._id, invoiceData);
        toast.success('Invoice updated successfully!');
      } else {
        console.log('Creating new invoice:', invoiceData);
        await api.createInvoice(invoiceData);
        toast.success('Invoice created successfully!');
      }

      setShowInvoiceModal(false);
      setEditingInvoice(null);
      setInvoiceServices([]);
      setInvoiceForm({
        patientName: '',
        patientEmail: '',
        patientPhone: '',
        doctorName: '',
        visitDate: '',
        visitTime: '',
        diseases: '',
        purposeOfVisit: '',
        subtotal: '',
        discount: '',
        tax: '',
        paymentStatus: 'Pending',
        paymentMethod: 'Cash',
        pendingAmount: '',
        notes: ''
      });
      loadInvoices();
    } catch (error) {
      console.error('Failed to save invoice:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save invoice';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setInvoiceForm({
      patientName: invoice.patientName,
      patientEmail: invoice.patientEmail || '',
      patientPhone: invoice.patientPhone || '',
      doctorName: invoice.doctorName || '',
      visitDate: invoice.visitDate?.split('T')[0] || '',
      subtotal: invoice.subtotal || '',
      discount: invoice.discount || '',
      tax: invoice.tax || '',
      paymentStatus: invoice.paymentStatus || 'Pending'
    });
    setShowInvoiceModal(true);
  };

  const handleDeleteInvoice = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await api.deleteInvoice(id);
        loadInvoices();
        toast.success('Invoice deleted successfully!');
      } catch (error) {
        console.error('Failed to delete invoice:', error);
        toast.error('Failed to delete invoice');
      }
    }
  };

  const exportInvoicesToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Invoice Records', 14, 22);
    
    const tableData = filteredInvoices.map(invoice => [
      invoice.invoiceNumber || invoice._id,
      invoice.patientName,
      invoice.doctorName || '-',
      new Date(invoice.visitDate).toLocaleDateString(),
      `$${invoice.subtotal}`,
      `$${invoice.totalAmount || (invoice.subtotal - (invoice.discount || 0) + (invoice.tax || 0))}`,
      invoice.paymentStatus
    ]);

    doc.autoTable({
      startY: 30,
      head: [['Invoice #', 'Patient', 'Doctor', 'Date', 'Subtotal', 'Total', 'Status']],
      body: tableData,
    });

    doc.save('invoices.pdf');
  };

  const exportInvoicesToCSV = () => {
    const headers = ['Invoice Number', 'Patient Name', 'Email', 'Phone', 'Doctor', 'Visit Date', 'Subtotal', 'Discount', 'Tax', 'Total Amount', 'Payment Status'];
    const rows = filteredInvoices.map(invoice => [
      invoice.invoiceNumber || invoice._id,
      invoice.patientName,
      invoice.patientEmail || '-',
      invoice.patientPhone || '-',
      invoice.doctorName || '-',
      new Date(invoice.visitDate).toLocaleDateString(),
      invoice.subtotal,
      invoice.discount || 0,
      invoice.tax || 0,
      invoice.totalAmount || (invoice.subtotal - (invoice.discount || 0) + (invoice.tax || 0)),
      invoice.paymentStatus
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoices.csv';
    a.click();
  };

  const exportInvoicesToExcel = () => {
    const headers = ['Invoice Number', 'Patient Name', 'Email', 'Phone', 'Doctor', 'Visit Date', 'Subtotal', 'Discount', 'Tax', 'Total Amount', 'Payment Status'];
    const rows = filteredInvoices.map(invoice => [
      invoice.invoiceNumber || invoice._id,
      invoice.patientName,
      invoice.patientEmail || '-',
      invoice.patientPhone || '-',
      invoice.doctorName || '-',
      new Date(invoice.visitDate).toLocaleDateString(),
      invoice.subtotal,
      invoice.discount || 0,
      invoice.tax || 0,
      invoice.totalAmount || (invoice.subtotal - (invoice.discount || 0) + (invoice.tax || 0)),
      invoice.paymentStatus
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoices.xls';
    a.click();
  };

  const filteredInvoices = invoices.filter(invoice =>
    invoice.patientName?.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
    invoice.invoiceNumber?.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
    invoice.patientEmail?.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
    invoice.doctorName?.toLowerCase().includes(invoiceSearch.toLowerCase())
  );

  // Prescription Functions
  const loadPrescriptions = async () => {
    try {
      console.log('Loading prescriptions...');
      const response = await api.getPrescriptions();
      setPrescriptions(response.data || []);
      console.log('Prescriptions loaded:', response.data?.length || 0);
    } catch (error) {
      console.error('Failed to load prescriptions:', error);
    }
  };

  const handlePrescriptionSubmit = async (e) => {
    e.preventDefault();
    
    if (!prescriptionForm.patientName || !prescriptionForm.doctorName || !prescriptionForm.medications) {
      alert('Please fill in all required fields (Patient Name, Doctor Name, Medications)');
      return;
    }

    try {
      const prescriptionData = {
        patientName: prescriptionForm.patientName,
        patientAge: parseInt(prescriptionForm.patientAge) || undefined,
        patientGender: prescriptionForm.patientGender,
        doctorName: prescriptionForm.doctorName,
        visitDate: prescriptionForm.visitDate,
        diagnosis: prescriptionForm.diagnosis,
        medications: prescriptionForm.medications,
        dosage: prescriptionForm.dosage,
        instructions: prescriptionForm.instructions,
        duration: prescriptionForm.duration
      };

      if (editingPrescription) {
        console.log('Updating prescription:', editingPrescription._id);
        await api.updatePrescription(editingPrescription._id, prescriptionData);
        toast.success('Prescription updated successfully!');
      } else {
        console.log('Creating new prescription:', prescriptionData);
        await api.createPrescription(prescriptionData);
        toast.success('Prescription created successfully!');
      }

      setShowPrescriptionModal(false);
      setEditingPrescription(null);
      setPrescriptionForm({
        patientName: '',
        patientAge: '',
        patientGender: '',
        doctorName: '',
        visitDate: '',
        diagnosis: '',
        medications: '',
        dosage: '',
        instructions: '',
        duration: ''
      });
      loadPrescriptions();
    } catch (error) {
      console.error('Failed to save prescription:', error);
      const errorMessage = error?.message || error?.data?.message || 'Failed to save prescription';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditPrescription = (prescription) => {
    setEditingPrescription(prescription);
    setPrescriptionForm({
      patientName: prescription.patientName,
      patientAge: prescription.patientAge || '',
      patientGender: prescription.patientGender || '',
      doctorName: prescription.doctorName || '',
      visitDate: prescription.visitDate?.split('T')[0] || '',
      diagnosis: prescription.diagnosis || '',
      medications: prescription.medications || '',
      dosage: prescription.dosage || '',
      instructions: prescription.instructions || '',
      duration: prescription.duration || ''
    });
    setShowPrescriptionModal(true);
  };

  const handleDeletePrescription = async (id) => {
    if (window.confirm('Are you sure you want to delete this prescription?')) {
      try {
        await api.deletePrescription(id);
        loadPrescriptions();
        toast.success('Prescription deleted successfully!');
      } catch (error) {
        console.error('Failed to delete prescription:', error);
        toast.error('Failed to delete prescription');
      }
    }
  };

  const handleDownloadPrescription = (prescription) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('PRESCRIPTION', 105, 20, { align: 'center' });
    
    // Prescription ID
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Prescription ID: ${prescription.prescriptionId || `RX${prescription._id?.slice(-4)}`}`, 14, 35);
    doc.text(`Date: ${new Date(prescription.visitDate).toLocaleDateString()}`, 14, 42);
    
    // Patient Information
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Patient Information', 14, 55);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Name: ${prescription.patientName}`, 14, 63);
    doc.text(`Age: ${prescription.patientAge || 'N/A'}`, 14, 70);
    doc.text(`Gender: ${prescription.patientGender || 'N/A'}`, 14, 77);
    
    // Doctor Information
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Doctor Information', 14, 90);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Doctor: ${prescription.doctorName}`, 14, 98);
    
    // Diagnosis
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Diagnosis', 14, 111);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const diagnosisLines = doc.splitTextToSize(prescription.diagnosis || 'N/A', 180);
    doc.text(diagnosisLines, 14, 119);
    
    // Medications
    let yPos = 119 + (diagnosisLines.length * 7) + 8;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Medications', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const medicationsLines = doc.splitTextToSize(prescription.medications || 'N/A', 180);
    doc.text(medicationsLines, 14, yPos + 8);
    
    // Dosage
    yPos = yPos + 8 + (medicationsLines.length * 7) + 8;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Dosage', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const dosageLines = doc.splitTextToSize(prescription.dosage || 'N/A', 180);
    doc.text(dosageLines, 14, yPos + 8);
    
    // Duration
    yPos = yPos + 8 + (dosageLines.length * 7) + 8;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Duration', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(prescription.duration || 'N/A', 14, yPos + 8);
    
    // Instructions
    yPos = yPos + 16;
    doc.setFontSize(14);
    doc.setTextColor(102, 126, 234);
    doc.text('Instructions', 14, yPos);
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    const instructionsLines = doc.splitTextToSize(prescription.instructions || 'N/A', 180);
    doc.text(instructionsLines, 14, yPos + 8);
    
    // Footer
    doc.setFontSize(9);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated prescription.', 105, 280, { align: 'center' });
    
    // Save PDF
    doc.save(`Prescription_${prescription.prescriptionId || prescription._id}.pdf`);
  };

  const exportPrescriptionsToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Prescription Records', 14, 22);
    
    const tableData = filteredPrescriptions.map(prescription => [
      prescription.prescriptionId || prescription._id,
      prescription.patientName,
      prescription.doctorName || '-',
      new Date(prescription.visitDate).toLocaleDateString(),
      prescription.diagnosis || '-',
      prescription.medications
    ]);

    doc.autoTable({
      startY: 30,
      head: [['ID', 'Patient', 'Doctor', 'Date', 'Diagnosis', 'Medications']],
      body: tableData,
    });

    doc.save('prescriptions.pdf');
  };

  const exportPrescriptionsToCSV = () => {
    const headers = ['Prescription ID', 'Patient Name', 'Age', 'Gender', 'Doctor', 'Visit Date', 'Diagnosis', 'Medications', 'Dosage', 'Instructions', 'Duration'];
    const rows = filteredPrescriptions.map(prescription => [
      prescription.prescriptionId || prescription._id,
      prescription.patientName,
      prescription.patientAge || '-',
      prescription.patientGender || '-',
      prescription.doctorName || '-',
      new Date(prescription.visitDate).toLocaleDateString(),
      prescription.diagnosis || '-',
      prescription.medications,
      prescription.dosage || '-',
      prescription.instructions || '-',
      prescription.duration || '-'
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prescriptions.csv';
    a.click();
  };

  const exportPrescriptionsToExcel = () => {
    const headers = ['Prescription ID', 'Patient Name', 'Age', 'Gender', 'Doctor', 'Visit Date', 'Diagnosis', 'Medications', 'Dosage', 'Instructions', 'Duration'];
    const rows = filteredPrescriptions.map(prescription => [
      prescription.prescriptionId || prescription._id,
      prescription.patientName,
      prescription.patientAge || '-',
      prescription.patientGender || '-',
      prescription.doctorName || '-',
      new Date(prescription.visitDate).toLocaleDateString(),
      prescription.diagnosis || '-',
      prescription.medications,
      prescription.dosage || '-',
      prescription.instructions || '-',
      prescription.duration || '-'
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prescriptions.xls';
    a.click();
  };

  const filteredPrescriptions = prescriptions.filter(prescription =>
    prescription.patientName?.toLowerCase().includes(prescriptionSearch.toLowerCase()) ||
    prescription.prescriptionId?.toLowerCase().includes(prescriptionSearch.toLowerCase()) ||
    prescription.doctorName?.toLowerCase().includes(prescriptionSearch.toLowerCase()) ||
    prescription.diagnosis?.toLowerCase().includes(prescriptionSearch.toLowerCase())
  );

  // Service Functions
  const loadServices = async () => {
    try {
      console.log('📥 Loading services...');
      const response = await api.getServices();
      console.log('📦 Services response:', response);
      const servicesData = Array.isArray(response) ? response : (Array.isArray(response.data) ? response.data : []);
      setServices(servicesData);
      console.log('✅ Services loaded:', servicesData.length);
    } catch (error) {
      console.error('❌ Failed to load services:', error);
      setServices([]);
    }
  };

  // Reports Functions
  const loadUserLogs = async () => {
    try {
      const response = await api.getUserLogs({ limit: 50 });
      const logsData = response.data || response;
      const formattedLogs = logsData.map(log => ({
        logId: log.logId,
        email: log.email,
        role: log.role,
        ipAddress: log.ipAddress,
        loginTime: new Date(log.createdAt).toLocaleString(),
        userAgent: log.userAgent,
        action: log.action,
        status: log.status
      }));
      setUserLogs(formattedLogs);
    } catch (error) {
      console.error('Failed to load user logs:', error);
      setUserLogs([]);
    }
  };

  const generateReport = async (reportType) => {
    try {
      setReportLoading(true);
      
      // Validate date range if dates are provided
      if (reportFilters.startDate && reportFilters.endDate) {
        const start = new Date(reportFilters.startDate);
        const end = new Date(reportFilters.endDate);
        if (start > end) {
          alert('Start date cannot be after end date');
          setReportLoading(false);
          return;
        }
      }
      
      // If no dates selected, show a confirmation
      if (!reportFilters.startDate && !reportFilters.endDate) {
        const confirmGenerate = window.confirm('No date range selected. Generate report for all records?');
        if (!confirmGenerate) {
          setReportLoading(false);
          return;
        }
      }

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(102, 126, 234);
      doc.text('CLINIC MANAGEMENT SYSTEM', pageWidth / 2, 20, { align: 'center' });
      
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text(reportType, pageWidth / 2, 30, { align: 'center' });
      
      // Report Info
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 40);
      if (reportFilters.startDate || reportFilters.endDate) {
        const dateRange = `Period: ${reportFilters.startDate || 'Start'} to ${reportFilters.endDate || 'End'}`;
        doc.text(dateRange, 14, 46);
      }
      
      let yPos = reportFilters.startDate || reportFilters.endDate ? 55 : 50;
      
      // Filter data based on date range
      const filterByDate = (items, dateField) => {
        if (!reportFilters.startDate && !reportFilters.endDate) return items;
        return items.filter(item => {
          const itemDate = new Date(item[dateField]);
          const start = reportFilters.startDate ? new Date(reportFilters.startDate) : new Date(0);
          const end = reportFilters.endDate ? new Date(reportFilters.endDate) : new Date();
          // Set end date to end of day (23:59:59)
          end.setHours(23, 59, 59, 999);
          return itemDate >= start && itemDate <= end;
        });
      };
      
      // Filter data by creation date
      const filterByCreationDate = (items) => {
        if (!reportFilters.startDate && !reportFilters.endDate) return items;
        return items.filter(item => {
          const createdDate = new Date(item.createdAt || item.date || item.visitDate);
          const start = reportFilters.startDate ? new Date(reportFilters.startDate) : new Date(0);
          const end = reportFilters.endDate ? new Date(reportFilters.endDate) : new Date();
          end.setHours(23, 59, 59, 999);
          return createdDate >= start && createdDate <= end;
        });
      };

      // Filter appointments by appointment date (not creation date)
      const filterAppointmentsByDate = (appointments) => {
        if (!reportFilters.startDate && !reportFilters.endDate) return appointments;
        return appointments.filter(appointment => {
          // Use appointment date (date or appointmentDate), not creation date
          const appointmentDate = new Date(appointment.date || appointment.appointmentDate || appointment.createdAt);
          const start = reportFilters.startDate ? new Date(reportFilters.startDate) : new Date(0);
          const end = reportFilters.endDate ? new Date(reportFilters.endDate) : new Date();
          end.setHours(23, 59, 59, 999);
          return appointmentDate >= start && appointmentDate <= end;
        });
      };

      // Generate report based on type
      switch (reportType) {
        case 'Patient Reports':
          const filteredPatients = filterByCreationDate(patients);
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Patient Records', 14, yPos);
          yPos += 8;
          
          doc.autoTable({
            startY: yPos,
            head: [['Patient ID', 'Name', 'Age', 'Phone', 'Gender', 'Added Date']],
            body: filteredPatients.map(p => [
              p.patientId || p._id?.slice(-6),
              p.name,
              p.age || 'N/A',
              p.phone,
              p.gender || 'N/A',
              new Date(p.createdAt).toLocaleDateString()
            ]),
            theme: 'striped',
            headStyles: { fillColor: [102, 126, 234] },
            styles: { fontSize: 8 }
          });
          
          doc.setFontSize(10);
          doc.text(`Total Patients Added: ${filteredPatients.length}`, 14, doc.lastAutoTable.finalY + 10);
          break;

        case 'Appointment Reports':
          const filteredAppointments = filterAppointmentsByDate(appointments);
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Appointment Records', 14, yPos);
          yPos += 8;
          
          doc.autoTable({
            startY: yPos,
            head: [['Appointment ID', 'Patient', 'Doctor', 'Date', 'Time', 'Status']],
            body: filteredAppointments.map(a => {
              const appointmentDate = a.date || a.appointmentDate;
              const appointmentTime = a.time || a.appointmentTime || '-';
              const patientName = a.patientName || `${a.firstName || ''} ${a.lastName || ''}`.trim() || '-';
              return [
                a.appointmentId || `APT${a._id?.slice(-4)}`,
                patientName,
                a.doctorName || '-',
                appointmentDate ? new Date(appointmentDate).toLocaleDateString() : '-',
                appointmentTime,
                a.status || 'Pending'
              ];
            }),
            theme: 'striped',
            headStyles: { fillColor: [102, 126, 234] },
            styles: { fontSize: 8 }
          });
          
          doc.setFontSize(10);
          doc.text(`Total Appointments: ${filteredAppointments.length}`, 14, doc.lastAutoTable.finalY + 10);
          break;

        case 'Employee Reports':
          const filteredEmployees = filterByCreationDate(employees);
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Employee Records', 14, yPos);
          yPos += 8;
          
          doc.autoTable({
            startY: yPos,
            head: [['Employee ID', 'Name', 'Phone', 'Designation', 'Department', 'Added Date']],
            body: filteredEmployees.map(e => [
              e.employeeId || e._id?.slice(-6),
              e.name,
              e.phone,
              e.designation || 'N/A',
              e.department || 'N/A',
              new Date(e.createdAt).toLocaleDateString()
            ]),
            theme: 'striped',
            headStyles: { fillColor: [102, 126, 234] },
            styles: { fontSize: 8 }
          });
          
          doc.setFontSize(10);
          doc.text(`Total Employees Added: ${filteredEmployees.length}`, 14, doc.lastAutoTable.finalY + 10);
          break;

        case 'Financial Reports':
          const filteredIncome = filterByCreationDate(incomeRecords);
          const filteredExpense = filterByCreationDate(expenseRecords);
          const totalIncome = filteredIncome.reduce((sum, i) => sum + parseFloat(i.amount || 0), 0);
          const totalExpense = filteredExpense.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
          const netBalance = totalIncome - totalExpense;
          
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Income Records', 14, yPos);
          yPos += 8;
          
          doc.autoTable({
            startY: yPos,
            head: [['Date', 'Category', 'Amount (Rs.)', 'Description']],
            body: filteredIncome.map(i => [
              new Date(i.date).toLocaleDateString(),
              i.category,
              `Rs. ${parseFloat(i.amount).toFixed(2)}`,
              i.description || 'N/A'
            ]),
            theme: 'striped',
            headStyles: { fillColor: [102, 126, 234] }
          });
          
          yPos = doc.lastAutoTable.finalY + 15;
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Expense Records', 14, yPos);
          yPos += 8;
          
          doc.autoTable({
            startY: yPos,
            head: [['Date', 'Category', 'Amount (Rs.)', 'Description']],
            body: filteredExpense.map(e => [
              new Date(e.date).toLocaleDateString(),
              e.category,
              `Rs. ${parseFloat(e.amount).toFixed(2)}`,
              e.description || 'N/A'
            ]),
            theme: 'striped',
            headStyles: { fillColor: [102, 126, 234] }
          });
          
          // Summary
          yPos = doc.lastAutoTable.finalY + 15;
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Financial Summary', 14, yPos);
          yPos += 8;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          doc.text(`Total Income: Rs. ${totalIncome.toFixed(2)}`, 14, yPos);
          doc.text(`Total Expense: Rs. ${totalExpense.toFixed(2)}`, 14, yPos + 7);
          doc.setTextColor(netBalance >= 0 ? 0 : 255, netBalance >= 0 ? 128 : 0, 0);
          doc.text(`Net Balance: Rs. ${netBalance.toFixed(2)}`, 14, yPos + 14);
          break;

        case 'All Reports':
          // Patient Summary
          const allFilteredPatients = filterByCreationDate(patients);
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Patient Summary', 14, yPos);
          yPos += 8;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          doc.text(`Total Patients Added: ${allFilteredPatients.length}`, 14, yPos);
          
          // Appointment Summary
          yPos += 12;
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Appointment Summary', 14, yPos);
          yPos += 8;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          const filteredAllAppointments = filterAppointmentsByDate(appointments);
          doc.text(`Total Appointments: ${filteredAllAppointments.length}`, 14, yPos);
          
          // Employee Summary
          yPos += 12;
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Employee Summary', 14, yPos);
          yPos += 8;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          const allFilteredEmployees = filterByCreationDate(employees);
          doc.text(`Total Employees Added: ${allFilteredEmployees.length}`, 14, yPos);
          
          // Financial Summary
          yPos += 12;
          const allIncome = filterByCreationDate(incomeRecords);
          const allExpense = filterByCreationDate(expenseRecords);
          const allTotalIncome = allIncome.reduce((sum, i) => sum + parseFloat(i.amount || 0), 0);
          const allTotalExpense = allExpense.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
          const allNetBalance = allTotalIncome - allTotalExpense;
          
          doc.setFontSize(12);
          doc.setTextColor(102, 126, 234);
          doc.text('Financial Summary', 14, yPos);
          yPos += 8;
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 0);
          doc.text(`Total Records: ${allIncome.length + allExpense.length}`, 14, yPos);
          doc.text(`Total Income: Rs. ${allTotalIncome.toFixed(2)}`, 14, yPos + 7);
          doc.text(`Total Expense: Rs. ${allTotalExpense.toFixed(2)}`, 14, yPos + 14);
          doc.setTextColor(allNetBalance >= 0 ? 0 : 255, allNetBalance >= 0 ? 128 : 0, 0);
          doc.text(`Net Balance: Rs. ${allNetBalance.toFixed(2)}`, 14, yPos + 21);
          break;

        default:
          throw new Error('Unknown report type');
      }

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('Generated by Clinic Management System', pageWidth / 2, pageHeight - 10, { align: 'center' });
      
      // Save PDF
      const fileName = `${reportType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      toast.success(`${reportType} generated successfully!`);
      
    } catch (error) {
      console.error(`Failed to generate ${reportType}:`, error);
      toast.error(`Failed to generate report: ${error.message}`);
    } finally {
      setReportLoading(false);
    }
  };

  const handleSavePayroll = async (e) => {
    e.preventDefault();
    
    if (!payrollForm.employeeId || !payrollForm.name || !payrollForm.salary) {
      alert('Please fill in Employee ID, Name, and Salary');
      return;
    }

    try {
      setReportLoading(true);
      
      // Calculate total salary
      const salary = parseFloat(payrollForm.salary) || 0;
      const deduction = parseFloat(payrollForm.deduction) || 0;
      const totalSalary = salary - deduction;

      const payrollData = {
        ...payrollForm,
        salary: salary,
        deduction: deduction,
        totalSalary: totalSalary
      };

      // Save payroll without generating PDF
      const response = await api.savePayroll(payrollData);
      
      alert(`Payroll saved successfully!\nEmployee: ${payrollForm.name}\nTotal Salary: Rs. ${totalSalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\nStatus: Pending`);
      
      // Reset form
      setPayrollForm({
        employeeId: '',
        name: '',
        phone: '',
        email: '',
        designation: '',
        role: '',
        payrollDate: '',
        payrollMonth: '',
        salary: '',
        deduction: '',
        paymentType: 'Bank Transfer',
        paymentTransfer: 'Bank Transfer',
        bankName: '',
        accountNumber: '',
        totalSalary: ''
      });
      
      setShowPayrollModal(false);
    } catch (error) {
      console.error('Failed to save payroll:', error);
      alert(`Failed to save payroll: ${error.response?.data?.message || error.message}`);
    } finally {
      setReportLoading(false);
    }
  };

  const handlePayrollSubmit = async (e) => {
    e.preventDefault();
    
    if (!payrollForm.employeeId || !payrollForm.name || !payrollForm.salary) {
      alert('Please fill in Employee ID, Name, and Salary');
      return;
    }

    try {
      setReportLoading(true);
      
      // Calculate total salary
      const salary = parseFloat(payrollForm.salary) || 0;
      const deduction = parseFloat(payrollForm.deduction) || 0;
      const totalSalary = salary - deduction;

      const payrollData = {
        ...payrollForm,
        salary: salary,
        deduction: deduction,
        totalSalary: totalSalary
      };

      // Generate PDF and save to database
      const response = await api.generatePayrollReport(payrollData);
      
      alert(`Payroll report generated and saved successfully!\nEmployee: ${payrollForm.name}\nTotal Salary: Rs. ${totalSalary.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\nStatus: Completed`);
      
      // Download PDF
      if (response.downloadUrl) {
        const downloadUrl = `http://localhost:5000${response.downloadUrl}`;
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `Payroll_${payrollForm.employeeId}_${payrollForm.payrollMonth || new Date().toISOString().split('T')[0]}.pdf`;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      
      // Reset form
      setPayrollForm({
        employeeId: '',
        name: '',
        phone: '',
        email: '',
        designation: '',
        role: '',
        payrollDate: '',
        payrollMonth: '',
        salary: '',
        deduction: '',
        paymentType: 'Bank Transfer',
        paymentTransfer: 'Bank Transfer',
        bankName: '',
        accountNumber: '',
        totalSalary: ''
      });
      
      setShowPayrollModal(false);
    } catch (error) {
      console.error('Failed to generate payroll:', error);
      alert(`Failed to generate payroll: ${error.response?.data?.message || error.message}`);
    } finally {
      setReportLoading(false);
    }
  };

  const getNextServiceId = () => {
    if (services.length === 0) return 'SRV0001';
    const maxId = services.reduce((max, service) => {
      const idNum = parseInt(service.serviceId?.replace('SRV', '') || '0');
      return Math.max(max, idNum);
    }, 0);
    return `SRV${String(maxId + 1).padStart(4, '0')}`;
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    
    if (!serviceForm.serviceName || !serviceForm.price) {
      alert('Please fill in all required fields (Service Name, Price)');
      return;
    }

    try {
      const serviceData = {
        serviceName: serviceForm.serviceName,
        tax: parseFloat(serviceForm.tax) || 0,
        price: parseFloat(serviceForm.price),
        description: serviceForm.description,
        serviceModel: serviceForm.serviceModel
      };

      if (editingService) {
        console.log('Updating service:', editingService._id);
        await api.updateService(editingService._id, serviceData);
        toast.success('Service updated successfully!');
      } else {
        console.log('Creating new service:', serviceData);
        await api.createService(serviceData);
        toast.success('Service created successfully!');
      }

      setShowServiceModal(false);
      setEditingService(null);
      setServiceForm({
        serviceName: '',
        tax: '',
        price: '',
        description: '',
        serviceModel: ''
      });
      loadServices();
    } catch (error) {
      console.error('Failed to save service:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to save service';
      toast.error(`Error: ${errorMessage}`);
    }
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceForm({
      serviceName: service.serviceName || '',
      tax: service.tax || '',
      price: service.price || '',
      description: service.description || '',
      serviceModel: service.serviceModel || ''
    });
    setShowServiceModal(true);
  };

  const handleDeleteService = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await api.deleteService(id);
        loadServices();
        toast.success('Service deleted successfully!');
      } catch (error) {
        console.error('Failed to delete service:', error);
        toast.error('Failed to delete service');
      }
    }
  };

  const exportServicesToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Services List', 14, 22);
    
    const tableData = filteredServices.map((service, index) => [
      index + 1,
      service.serviceName,
      service.tax ? `${service.tax}%` : '0%',
      `Rs. ${service.price}`,
      service.serviceModel || '-'
    ]);

    doc.autoTable({
      startY: 30,
      head: [['S.No', 'Service Name', 'Tax', 'Price', 'Service Model']],
      body: tableData,
    });

    doc.save('services.pdf');
  };

  const exportServicesToCSV = () => {
    const headers = ['S.No', 'Service Name', 'Tax (%)', 'Price (Rs.)', 'Description', 'Service Model'];
    const rows = filteredServices.map((service, index) => [
      index + 1,
      service.serviceName,
      service.tax || 0,
      service.price,
      service.description || '-',
      service.serviceModel || '-'
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'services.csv';
    a.click();
  };

  const exportServicesToExcel = () => {
    const headers = ['S.No', 'Service Name', 'Tax (%)', 'Price (Rs.)', 'Description', 'Service Model'];
    const rows = filteredServices.map((service, index) => [
      index + 1,
      service.serviceName,
      service.tax || 0,
      service.price,
      service.description || '-',
      service.serviceModel || '-'
    ]);

    let content = '<table><thead><tr>';
    headers.forEach(header => {
      content += `<th>${header}</th>`;
    });
    content += '</tr></thead><tbody>';
    
    rows.forEach(row => {
      content += '<tr>';
      row.forEach(cell => {
        content += `<td>${cell}</td>`;
      });
      content += '</tr>';
    });
    content += '</tbody></table>';

    const blob = new Blob([content], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'services.xls';
    a.click();
  };

  const filteredServices = services.filter(service =>
    service.serviceName?.toLowerCase().includes(serviceSearch.toLowerCase()) ||
    service.serviceModel?.toLowerCase().includes(serviceSearch.toLowerCase()) ||
    service.description?.toLowerCase().includes(serviceSearch.toLowerCase())
  );

  // Settings Functions
  const loadSettings = async () => {
    try {
      console.log('Loading settings...');
      const response = await api.getSettings();
      setSettings(response.data || {});
      console.log('Settings loaded');
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const loadRoles = async () => {
    try {
      const response = await api.getRoles();
      setRoles(response.data || []);
    } catch (error) {
      console.error('Failed to load roles:', error);
    }
  };

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settings);
      toast.success('Settings updated successfully!');
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update settings');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('❌ New passwords do not match!');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      alert('❌ Password must be at least 6 characters long!');
      return;
    }

    try {
      const adminEmail = user?.email || localStorage.getItem('userEmail') || 'admin@medicore.com';
      
      // Call backend API to change password
      const response = await api.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        adminEmail: adminEmail,
      });
      
      if (response.success) {
        alert('✅ Password changed successfully! Please use your new password on next login.');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        alert('❌ ' + (response.message || 'Failed to change password'));
      }
    } catch (error) {
      console.error('Failed to change password:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to change password';
      alert('❌ ' + errorMsg);
    }
  };

  const handleRoleSubmit = async (e) => {
    e.preventDefault();
    
    if (!roleForm.name) {
      alert('Please enter role name');
      return;
    }

    try {
      if (editingRole) {
        await api.updateRole(editingRole._id, roleForm);
        alert('Role updated successfully!');
      } else {
        await api.createRole(roleForm);
        alert('Role created successfully!');
      }

      setShowRoleModal(false);
      setEditingRole(null);
      setRoleForm({
        name: '',
        description: '',
        permissions: []
      });
      loadRoles();
    } catch (error) {
      console.error('Failed to save role:', error);
      alert('Failed to save role');
    }
  };

  const handleEditRole = (role) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions || []
    });
    setShowRoleModal(true);
  };

  const handleDeleteRole = async (id) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      try {
        await api.deleteRole(id);
        loadRoles();
        alert('Role deleted successfully!');
      } catch (error) {
        console.error('Failed to delete role:', error);
        alert('Failed to delete role');
      }
    }
  };

  const handlePermissionToggle = (permission) => {
    const permissions = roleForm.permissions.includes(permission)
      ? roleForm.permissions.filter(p => p !== permission)
      : [...roleForm.permissions, permission];
    setRoleForm({ ...roleForm, permissions });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading"></div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
    
    <div className="dashboard-container">
      {/* Mobile Menu Overlay */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
      )}
      
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <i className="fas fa-stethoscope"></i>
            <span>MediCore</span>
          </div>
          <div className="logo-icon">
            {profilePicturePreview ? (
              <img src={profilePicturePreview} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
            ) : (
              <i className="fas fa-clinic-medical"></i>
            )}
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('overview');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-home"></i>
            <span>Overview</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'patients' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('patients');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-users"></i>
            <span>Patients</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'doctors' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('doctors');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-user-md"></i>
            <span>Doctors</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('employees');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-user-tie"></i>
            <span>Employees</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'appointments' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('appointments');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-calendar-alt"></i>
            <span>Appointments</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'financial' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('financial');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-dollar-sign"></i>
            <span>Financial</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'invoices' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('invoices');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-file-invoice"></i>
            <span>Invoices</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'prescriptions' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('prescriptions');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-prescription"></i>
            <span>Prescriptions</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('services');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-concierge-bell"></i>
            <span>Services</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('reports');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-chart-bar"></i>
            <span>Reports</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('settings');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-cog"></i>
            <span>Settings</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-left">
            <button className="mobile-menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="fas fa-bars"></i>
            </button>
            <h1>Welcome, {user?.firstName || 'Admin'}</h1>
          </div>
          <div className="user-info">
            <span>{user?.email}</span>
            <div className="user-avatar">
              {profilePicturePreview ? (
                <img src={profilePicturePreview} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              ) : (
                <i className="fas fa-user"></i>
              )}
            </div>
            <button 
              onClick={handleLogout}
              style={{
                marginLeft: '15px',
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)';
              }}
            >
              <i className="fas fa-sign-out-alt"></i>
              <span>Logout</span>
            </button>
          </div>
        </header>

        <div className="dashboard-body">
          {activeTab === 'overview' && (
            <div className="overview-section">
              <h2 className="section-title">Dashboard Overview</h2>
              <div className="stats-grid">
                <div className="stat-card blue">
                  <div className="stat-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{stats?.totalPatients || 0}</h3>
                    <p>Total Patients</p>
                  </div>
                </div>
                <div className="stat-card green">
                  <div className="stat-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{stats?.totalAppointments || 0}</h3>
                    <p>Appointments</p>
                  </div>
                </div>
                <div className="stat-card purple">
                  <div className="stat-icon">
                    <i className="fas fa-user-md"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{stats?.totalDoctors || 0}</h3>
                    <p>Doctors</p>
                  </div>
                </div>
              </div>

              <div className="quick-actions">
                <h3>Quick Actions</h3>
                <div className="actions-grid">
                  <button className="action-card" onClick={() => setActiveTab('patients')}>
                    <i className="fas fa-user-plus"></i>
                    <span>Add Patient</span>
                  </button>
                  <button className="action-card" onClick={() => setActiveTab('appointments')}>
                    <i className="fas fa-calendar-plus"></i>
                    <span>New Appointment</span>
                  </button>
                  <button className="action-card" onClick={() => setActiveTab('doctors')}>
                    <i className="fas fa-user-md"></i>
                    <span>Manage Doctors</span>
                  </button>
                  <button className="action-card" onClick={() => setActiveTab('financial')}>
                    <i className="fas fa-file-invoice-dollar"></i>
                    <span>View Financials</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-user-injured"></i>
                  <h2>Patient Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowPatientModal(true)}>
                    <i className="fas fa-user-plus"></i> Add Patient
                  </button>
                  <button className="btn-export pdf" onClick={exportPatientsToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportPatientsToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportPatientsToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '25%' }} />
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '15%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', paddingLeft: '20px' }}><i className="fas fa-id-card"></i> PATIENT ID</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-user"></i> NAME</th>
                      <th style={{ textAlign: 'center' }}><i className="fas fa-calendar-alt"></i> AGE</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-phone"></i> PHONE</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-venus-mars"></i> GENDER</th>
                      <th style={{ textAlign: 'center' }}><i className="fas fa-tools"></i> ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="no-records">
                          No patient records found. Click "Add Patient" to create a new record.
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((patient) => (
                        <tr key={patient._id || patient.id}>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle', paddingLeft: '20px' }}>{patient.patientId || `PAT${patient._id?.slice(-4)}`}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}><strong>{patient.name}</strong></td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>{patient.age}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{patient.phone}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{patient.gender}</td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                              <button 
                                className="btn-patient-edit" 
                                onClick={() => handleEditPatient(patient)}
                                title="Edit Patient"
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>
                              <button 
                                className="btn-patient-delete" 
                                onClick={() => handleDeletePatient(patient._id || patient.id)}
                                title="Delete Patient"
                              >
                                <i className="fas fa-trash-alt"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Patient Modal */}
              {showPatientModal && (
                <div className="modal-overlay" onClick={() => setShowPatientModal(false)}>
                  <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
                    <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px' }}>
                      <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fas fa-user-injured"></i>
                        {editingPatient ? 'Edit Patient' : 'New Patient'}
                      </h3>
                      <button className="modal-close" onClick={() => {
                        setShowPatientModal(false);
                        setEditingPatient(null);
                      }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white' }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handlePatientSubmit} style={{ padding: '20px' }}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Patient ID *</label>
                          <input
                            type="text"
                            value={patientForm.patientId}
                            onChange={(e) => setPatientForm({ ...patientForm, patientId: e.target.value })}
                            required
                            placeholder="Enter patient ID"
                          />
                        </div>
                        <div className="form-group">
                          <label>Name *</label>
                          <input
                            type="text"
                            value={patientForm.name}
                            onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                            required
                            placeholder="Enter patient name"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Age *</label>
                          <input
                            type="number"
                            value={patientForm.age}
                            onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                            required
                            min="0"
                            placeholder="Enter age"
                          />
                        </div>
                        <div className="form-group">
                          <label>Gender *</label>
                          <select
                            value={patientForm.gender}
                            onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                            required
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Blood Group</label>
                          <select
                            value={patientForm.bloodGroup}
                            onChange={(e) => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}
                          >
                            <option value="">Select Blood Group</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Phone *</label>
                          <input
                            type="tel"
                            value={patientForm.phone}
                            onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                            required
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            value={patientForm.email}
                            onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                            placeholder="Enter email address"
                          />
                        </div>
                        <div className="form-group">
                          <label>Emergency Contact</label>
                          <input
                            type="tel"
                            value={patientForm.emergencyContact}
                            onChange={(e) => setPatientForm({ ...patientForm, emergencyContact: e.target.value })}
                            placeholder="Emergency contact number"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group full-width">
                          <label>Address</label>
                          <input
                            type="text"
                            value={patientForm.address}
                            onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
                            placeholder="Enter address"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group full-width">
                          <label>Medical History</label>
                          <textarea
                            value={patientForm.medicalHistory}
                            onChange={(e) => setPatientForm({ ...patientForm, medicalHistory: e.target.value })}
                            rows="3"
                            placeholder="Enter medical history, allergies, current medications, etc."
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowPatientModal(false);
                          setEditingPatient(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingPatient ? 'Update Patient' : 'Add Patient'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-file-invoice"></i>
                  <h2>Invoice Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowInvoiceModal(true)}>
                    <i className="fas fa-plus"></i> Create Invoice
                  </button>
                  <button className="btn-export pdf" onClick={exportInvoicesToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportInvoicesToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportInvoicesToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '14%' }} />
                    <col style={{ width: '8%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>INVOICE #</th>
                      <th>PATIENT NAME</th>
                      <th>DOCTOR</th>
                      <th>VISIT DATE</th>
                      <th>SUBTOTAL</th>
                      <th>PHONE</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="no-records">
                          No invoice records found. Click "Create Invoice" to create a new invoice.
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map((invoice) => (
                        <tr key={invoice._id || invoice.id}>
                          <td>{invoice.invoiceNumber || `INV${invoice._id?.slice(-4)}`}</td>
                          <td>{invoice.patientName}</td>
                          <td>{invoice.doctorName || '-'}</td>
                          <td>{new Date(invoice.visitDate).toLocaleDateString()}</td>
                          <td>Rs. {parseFloat(invoice.subtotal).toFixed(2)}</td>
                          <td>{invoice.patientPhone || '-'}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                              <button 
                                className="btn-invoice-edit" 
                                onClick={() => handleEditInvoice(invoice)}
                                title="Update"
                              >
                                <i className="fas fa-edit"></i> Update
                              </button>
                              <button 
                                className="btn-invoice-delete" 
                                onClick={() => handleDeleteInvoice(invoice._id || invoice.id)}
                                title="Delete"
                              >
                                <i className="fas fa-trash"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Invoice Modal */}
              {showInvoiceModal && (
                <div className="modal-overlay" onClick={() => setShowInvoiceModal(false)}>
                  <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
                    <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px' }}>
                      <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fas fa-file-invoice"></i>
                        {editingInvoice ? 'Edit Invoice' : 'New Invoice'}
                      </h3>
                      <button className="modal-close" onClick={() => {
                        setShowInvoiceModal(false);
                        setEditingInvoice(null);
                        setInvoiceServices([]);
                      }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white' }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleInvoiceSubmit} style={{ padding: '20px' }}>
                      {/* Invoice Number */}
                      <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                          <i className="fas fa-hashtag"></i> Invoice Number *
                        </label>
                        <input
                          type="text"
                          value={editingInvoice?.invoiceNumber || `INV-${String(invoices.length + 1).padStart(4, '0')}`}
                          disabled
                          style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed', width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px' }}
                        />
                      </div>

                      {/* Patient Information */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#667eea', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #667eea' }}>
                          <i className="fas fa-user"></i> Patient Information
                        </h4>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label><i className="fas fa-user"></i> Patient Name *</label>
                            <input
                              type="text"
                              value={invoiceForm.patientName}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, patientName: e.target.value })}
                              required
                              placeholder="Enter patient name"
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-envelope"></i> Email *</label>
                            <input
                              type="email"
                              value={invoiceForm.patientEmail}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, patientEmail: e.target.value })}
                              required
                              placeholder="Enter email address"
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-phone"></i> Phone Number *</label>
                            <input
                              type="tel"
                              value={invoiceForm.patientPhone}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, patientPhone: e.target.value })}
                              required
                              placeholder="Enter phone number"
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-calendar-alt"></i> Visit Date *</label>
                            <input
                              type="date"
                              value={invoiceForm.visitDate}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, visitDate: e.target.value })}
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-clock"></i> Visit Time *</label>
                            <input
                              type="time"
                              value={invoiceForm.visitTime}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, visitTime: e.target.value })}
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-user-md"></i> Doctor Name *</label>
                            <input
                              type="text"
                              value={invoiceForm.doctorName}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, doctorName: e.target.value })}
                              required
                              placeholder="Enter doctor name"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Medical Information */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#667eea', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #667eea' }}>
                          <i className="fas fa-heartbeat"></i> Medical Information
                        </h4>
                        <div className="form-group" style={{ marginBottom: '15px' }}>
                          <label><i className="fas fa-notes-medical"></i> Patient Diseases/Conditions *</label>
                          <textarea
                            value={invoiceForm.diseases}
                            onChange={(e) => setInvoiceForm({ ...invoiceForm, diseases: e.target.value })}
                            required
                            rows="3"
                            placeholder="Enter diseases or medical conditions"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical' }}
                          />
                        </div>
                        <div className="form-group">
                          <label><i className="fas fa-clipboard-list"></i> Purpose of Visit *</label>
                          <textarea
                            value={invoiceForm.purposeOfVisit}
                            onChange={(e) => setInvoiceForm({ ...invoiceForm, purposeOfVisit: e.target.value })}
                            required
                            rows="3"
                            placeholder="Enter purpose of visit"
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical' }}
                          />
                        </div>
                      </div>

                      {/* Services */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#667eea', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #667eea' }}>
                          <i className="fas fa-concierge-bell"></i> Services *
                        </h4>
                        <div style={{ marginBottom: '15px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const newService = {
                                id: Date.now(),
                                serviceName: '',
                                price: 0,
                                quantity: 1,
                                discount: 0,
                                total: 0
                              };
                              setInvoiceServices([...invoiceServices, newService]);
                            }}
                            style={{
                              background: '#667eea',
                              color: 'white',
                              border: 'none',
                              padding: '10px 20px',
                              borderRadius: '5px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}
                          >
                            <i className="fas fa-plus"></i> Add New Service
                          </button>
                        </div>

                        {invoiceServices.length === 0 ? (
                          <div style={{ 
                            padding: '20px', 
                            background: '#f8f9fa', 
                            borderRadius: '8px', 
                            textAlign: 'center',
                            border: '2px dashed #ddd'
                          }}>
                            <i className="fas fa-info-circle" style={{ fontSize: '24px', color: '#667eea', marginBottom: '10px' }}></i>
                            <p style={{ margin: 0, color: '#666' }}>No services available. Please add services from Services Management first.</p>
                            <p style={{ margin: '10px 0 0', fontSize: '14px', color: '#999' }}>Click "Add New Service" to add services to the invoice.</p>
                          </div>
                        ) : (
                          <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                              <thead>
                                <tr style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                                  <th style={{ padding: '12px', textAlign: 'left' }}>SERVICE NAME</th>
                                  <th style={{ padding: '12px', textAlign: 'center', width: '150px' }}>PRICE (Rs.)</th>
                                  <th style={{ padding: '12px', textAlign: 'center', width: '100px' }}>QUANTITY</th>
                                  <th style={{ padding: '12px', textAlign: 'center', width: '120px' }}>DISCOUNT (Rs.)</th>
                                  <th style={{ padding: '12px', textAlign: 'center', width: '150px' }}>TOTAL (Rs.)</th>
                                  <th style={{ padding: '12px', textAlign: 'center', width: '80px' }}>ACTIONS</th>
                                </tr>
                              </thead>
                              <tbody>
                                {invoiceServices.map((service, index) => {
                                  const total = (service.price * service.quantity) - (service.discount || 0);
                                  return (
                                    <tr key={service.id} style={{ borderBottom: '1px solid #eee' }}>
                                      <td style={{ padding: '10px' }}>
                                        <select
                                          value={service.serviceName}
                                          onChange={(e) => {
                                            const selectedService = services.find(s => s.serviceName === e.target.value);
                                            const updatedServices = [...invoiceServices];
                                            updatedServices[index] = {
                                              ...updatedServices[index],
                                              serviceName: e.target.value,
                                              price: selectedService?.price || 0
                                            };
                                            setInvoiceServices(updatedServices);
                                          }}
                                          style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                        >
                                          <option value="">Select service</option>
                                          {services.map(s => (
                                            <option key={s._id} value={s.serviceName}>{s.serviceName}</option>
                                          ))}
                                        </select>
                                      </td>
                                      <td style={{ padding: '10px', textAlign: 'center' }}>
                                        <input
                                          type="number"
                                          value={service.price}
                                          onChange={(e) => {
                                            const updatedServices = [...invoiceServices];
                                            updatedServices[index].price = parseFloat(e.target.value) || 0;
                                            setInvoiceServices(updatedServices);
                                          }}
                                          style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}
                                        />
                                      </td>
                                      <td style={{ padding: '10px', textAlign: 'center' }}>
                                        <input
                                          type="number"
                                          value={service.quantity}
                                          onChange={(e) => {
                                            const updatedServices = [...invoiceServices];
                                            updatedServices[index].quantity = parseInt(e.target.value) || 1;
                                            setInvoiceServices(updatedServices);
                                          }}
                                          min="1"
                                          style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}
                                        />
                                      </td>
                                      <td style={{ padding: '10px', textAlign: 'center' }}>
                                        <input
                                          type="number"
                                          value={service.discount}
                                          onChange={(e) => {
                                            const updatedServices = [...invoiceServices];
                                            updatedServices[index].discount = parseFloat(e.target.value) || 0;
                                            setInvoiceServices(updatedServices);
                                          }}
                                          min="0"
                                          style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}
                                        />
                                      </td>
                                      <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold' }}>
                                        Rs. {total.toLocaleString()}
                                      </td>
                                      <td style={{ padding: '10px', textAlign: 'center' }}>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updatedServices = invoiceServices.filter((_, i) => i !== index);
                                            setInvoiceServices(updatedServices);
                                          }}
                                          style={{
                                            background: '#dc3545',
                                            color: 'white',
                                            border: 'none',
                                            padding: '6px 12px',
                                            borderRadius: '4px',
                                            cursor: 'pointer'
                                          }}
                                        >
                                          <i className="fas fa-trash"></i>
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Billing Information */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#667eea', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #667eea' }}>
                          <i className="fas fa-receipt"></i> Billing Information
                        </h4>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label><i className="fas fa-dollar-sign"></i> Sub Total Amount (Rs.) *</label>
                            <input
                              type="number"
                              value={invoiceServices.reduce((sum, s) => sum + (s.price * s.quantity), 0).toFixed(2)}
                              disabled
                              style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-percent"></i> Discount (Rs.)</label>
                            <input
                              type="number"
                              value={invoiceServices.reduce((sum, s) => sum + (s.discount || 0), 0).toFixed(2)}
                              disabled
                              style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-file-invoice-dollar"></i> Tax Amount (Rs.)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={invoiceForm.tax}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, tax: e.target.value })}
                              min="0"
                              placeholder="0"
                            />
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-money-bill-wave"></i> Total Amount (Rs.) *</label>
                            <input
                              type="number"
                              value={(
                                invoiceServices.reduce((sum, s) => sum + ((s.price * s.quantity) - (s.discount || 0)), 0) + 
                                (parseFloat(invoiceForm.tax) || 0)
                              ).toFixed(2)}
                              disabled
                              style={{ backgroundColor: '#e3f2fd', fontWeight: 'bold', fontSize: '16px', cursor: 'not-allowed' }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Payment Information */}
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ color: '#667eea', marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #667eea' }}>
                          <i className="fas fa-credit-card"></i> Payment Information
                        </h4>
                        <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label><i className="fas fa-check-circle"></i> Payment Status *</label>
                            <select
                              value={invoiceForm.paymentStatus}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, paymentStatus: e.target.value })}
                              required
                            >
                              <option value="Paid">Paid</option>
                              <option value="Pending">Pending</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label><i className="fas fa-wallet"></i> Payment Method</label>
                            <select
                              value={invoiceForm.paymentMethod}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, paymentMethod: e.target.value })}
                            >
                              <option value="Cash">Cash</option>
                              <option value="Card">Card</option>
                              <option value="Insurance">Insurance</option>
                              <option value="Online">Online</option>
                            </select>
                          </div>
                        </div>
                        {invoiceForm.paymentStatus === 'Pending' && (
                          <div className="form-group" style={{ marginTop: '15px' }}>
                            <label><i className="fas fa-money-bill-wave"></i> Pending Payment Amount (Rs.) *</label>
                            <input
                              type="number"
                              value={invoiceForm.pendingAmount}
                              onChange={(e) => setInvoiceForm({ ...invoiceForm, pendingAmount: e.target.value })}
                              placeholder="Enter pending amount in Rs."
                              min="0"
                              step="0.01"
                              required
                              style={{ width: '100%', padding: '10px', border: '2px solid #667eea', borderRadius: '5px', fontSize: '14px' }}
                            />
                          </div>
                        )}
                        <div className="form-group" style={{ marginTop: '15px' }}>
                          <label><i className="fas fa-sticky-note"></i> Notes (if any)</label>
                          <textarea
                            value={invoiceForm.notes}
                            onChange={(e) => setInvoiceForm({ ...invoiceForm, notes: e.target.value })}
                            rows="3"
                            placeholder="Enter any additional notes or remarks..."
                            style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical' }}
                          />
                        </div>
                      </div>

                      <div className="modal-actions" style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '20px', borderTop: '1px solid #eee' }}>
                        <button 
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => {
                            setShowInvoiceModal(false);
                            setEditingInvoice(null);
                            setInvoiceServices([]);
                          }}
                          style={{
                            padding: '10px 24px',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            background: '#6c757d',
                            color: 'white'
                          }}
                        >
                          <i className="fas fa-times"></i> Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="btn btn-primary"
                          style={{
                            padding: '10px 24px',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white'
                          }}
                        >
                          <i className="fas fa-save"></i> {editingInvoice ? 'Update Invoice' : 'Create Invoice'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-prescription"></i>
                  <h2>Prescription Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowPrescriptionModal(true)}>
                    <i className="fas fa-plus"></i> Add Prescription
                  </button>
                  <button className="btn-export pdf" onClick={exportPrescriptionsToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportPrescriptionsToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportPrescriptionsToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '11%' }} />
                    <col style={{ width: '13%' }} />
                    <col style={{ width: '7%' }} />
                    <col style={{ width: '13%' }} />
                    <col style={{ width: '11%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '9%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>PRESCRIPTION ID</th>
                      <th>PATIENT NAME</th>
                      <th>AGE</th>
                      <th>DOCTOR NAME</th>
                      <th>VISIT DATE</th>
                      <th>DIAGNOSIS</th>
                      <th>MEDICATIONS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPrescriptions.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="no-records">
                          No prescription records found. Click "Add Prescription" to create a new prescription.
                        </td>
                      </tr>
                    ) : (
                      filteredPrescriptions.map((prescription) => (
                        <tr key={prescription._id || prescription.id}>
                          <td>{prescription.prescriptionId || `RX${prescription._id?.slice(-4)}`}</td>
                          <td>{prescription.patientName}</td>
                          <td>{prescription.patientAge || '-'}</td>
                          <td>{prescription.doctorName}</td>
                          <td>{new Date(prescription.visitDate).toLocaleDateString()}</td>
                          <td>{prescription.diagnosis || '-'}</td>
                          <td>{prescription.medications}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                              <button 
                                className="btn-prescription-edit" 
                                onClick={() => handleEditPrescription(prescription)}
                                title="Update"
                              >
                                <i className="fas fa-edit"></i> Update
                              </button>
                              <button 
                                className="btn-prescription-delete" 
                                onClick={() => handleDeletePrescription(prescription._id || prescription.id)}
                                title="Delete"
                              >
                                <i className="fas fa-trash"></i> Delete
                              </button>
                              <button 
                                className="btn-prescription-download" 
                                onClick={() => handleDownloadPrescription(prescription)}
                                title="Download PDF"
                              >
                                <i className="fas fa-download"></i> Download
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Prescription Modal */}
              {showPrescriptionModal && (
                <div className="modal-overlay" onClick={() => setShowPrescriptionModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>{editingPrescription ? 'Edit Prescription' : 'Add New Prescription'}</h3>
                      <button className="modal-close" onClick={() => {
                        setShowPrescriptionModal(false);
                        setEditingPrescription(null);
                      }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handlePrescriptionSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Patient Name *</label>
                          <input
                            type="text"
                            value={prescriptionForm.patientName}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patientName: e.target.value })}
                            required
                            placeholder="Enter patient name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Patient Age</label>
                          <input
                            type="number"
                            value={prescriptionForm.patientAge}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patientAge: e.target.value })}
                            min="0"
                            max="150"
                            placeholder="Enter age"
                          />
                        </div>
                        <div className="form-group">
                          <label>Gender</label>
                          <select
                            value={prescriptionForm.patientGender}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patientGender: e.target.value })}
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Doctor Name *</label>
                          <input
                            type="text"
                            value={prescriptionForm.doctorName}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, doctorName: e.target.value })}
                            required
                            placeholder="Enter doctor name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Visit Date</label>
                          <input
                            type="date"
                            value={prescriptionForm.visitDate}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, visitDate: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Duration</label>
                          <input
                            type="text"
                            value={prescriptionForm.duration}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                            placeholder="e.g., 7 days, 2 weeks"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Diagnosis</label>
                          <textarea
                            value={prescriptionForm.diagnosis}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })}
                            rows="2"
                            placeholder="Enter diagnosis"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Medications *</label>
                          <textarea
                            value={prescriptionForm.medications}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medications: e.target.value })}
                            required
                            rows="2"
                            placeholder="Enter medications (e.g., Amoxicillin 500mg, Ibuprofen 400mg)"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Dosage</label>
                          <textarea
                            value={prescriptionForm.dosage}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                            rows="2"
                            placeholder="Enter dosage information (e.g., 1 tablet twice daily)"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Instructions</label>
                          <textarea
                            value={prescriptionForm.instructions}
                            onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                            rows="3"
                            placeholder="Enter special instructions (e.g., Take with food, Avoid alcohol)"
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowPrescriptionModal(false);
                          setEditingPrescription(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingPrescription ? 'Update Prescription' : 'Add Prescription'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-calendar-check"></i>
                  <h2>Appointment Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowAppointmentModal(true)}>
                    <i className="fas fa-plus"></i> Add Appointment
                  </button>
                  <button className="btn-export pdf" onClick={exportAppointmentsToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportAppointmentsToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportAppointmentsToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              {/* Appointment Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card pending" style={{'--card-color-start': '#f59e0b', '--card-color-end': '#d97706'}}>
                  <div className="stat-icon">
                    <i className="fas fa-hourglass-half"></i>
                  </div>
                  <div className="stat-details">
                    <h3>{appointments.filter(a => a.status === 'Pending').length}</h3>
                    <p>Pending</p>
                  </div>
                </div>
                <div className="stat-card scheduled">
                  <div className="stat-icon">
                    <i className="fas fa-calendar-plus"></i>
                  </div>
                  <div className="stat-details">
                    <h3>{appointments.filter(a => a.status === 'Scheduled').length}</h3>
                    <p>Scheduled</p>
                  </div>
                </div>
                <div className="stat-card confirmed">
                  <div className="stat-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="stat-details">
                    <h3>{appointments.filter(a => a.status === 'Confirmed').length}</h3>
                    <p>Confirmed</p>
                  </div>
                </div>
                <div className="stat-card completed">
                  <div className="stat-icon">
                    <i className="fas fa-check-double"></i>
                  </div>
                  <div className="stat-details">
                    <h3>{appointments.filter(a => a.status === 'Completed').length}</h3>
                    <p>Completed</p>
                  </div>
                </div>
              </div>

              <div className="filter-search-container">
                <div className="filter-group">
                  <label><i className="fas fa-filter"></i> Status Filter:</label>
                  <select
                    value={appointmentStatusFilter}
                    onChange={(e) => setAppointmentStatusFilter(e.target.value)}
                    className="filter-select"
                  >
                    <option value="All Status">📋 All Status</option>
                    <option value="Pending">⏳ Pending</option>
                    <option value="Scheduled">📅 Scheduled</option>
                    <option value="Confirmed">✅ Confirmed</option>
                    <option value="Completed">✔️ Completed</option>
                    <option value="Cancelled">❌ Cancelled</option>
                  </select>
                </div>
                <div className="search-group">
                  <i className="fas fa-search search-icon"></i>
                  <input
                    type="text"
                    placeholder="🔍 Search by patient, doctor, or appointment ID..."
                    value={appointmentSearch}
                    onChange={(e) => setAppointmentSearch(e.target.value)}
                    className="search-input"
                  />
                </div>
              </div>

              <div className="financial-table-container">
                {/* Appointment table removed as requested */}
                              <table className="financial-table">
                                <colgroup>
                                  <col style={{ width: '18%' }} />
                                  <col style={{ width: '24%' }} />
                                  <col style={{ width: '18%' }} />
                                  <col style={{ width: '15%' }} />
                                  <col style={{ width: '15%' }} />
                                  <col style={{ width: '10%' }} />
                                </colgroup>
                                <thead>
                                  <tr>
                                    <th>APPOINTMENT ID</th>
                                    <th>PATIENT NAME</th>
                                    <th>DATE</th>
                                    <th>TIME</th>
                                    <th>PHONE NO</th>
                                    <th>ACTIONS</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {filteredAppointments.length === 0 ? (
                                    <tr>
                                      <td colSpan="6" className="no-records">
                                        {appointments.length === 0 
                                          ? 'No appointment records found. Click "Add Appointment" to create a new appointment.'
                                          : 'No appointments match your search criteria.'}
                                      </td>
                                    </tr>
                                  ) : (
                                    filteredAppointments.map((appointment) => {
                                      const patientName = appointment.patientName || `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim();
                                      const appointmentDate = appointment.date || appointment.appointmentDate;
                                      const appointmentTime = appointment.time || appointment.appointmentTime || '-';
                                      const phone = appointment.phone || '-';
                                      return (
                                        <tr key={appointment._id || appointment.id}>
                                          <td>{appointment.appointmentId || `APT${appointment._id?.slice(-4)}`}</td>
                                          <td>{patientName || '-'}</td>
                                          <td>{appointmentDate ? new Date(appointmentDate).toLocaleDateString() : '-'}</td>
                                          <td>{appointmentTime}</td>
                                          <td>{phone}</td>
                                          <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                                              <button 
                                                className="btn-appointment-edit" 
                                                onClick={() => handleEditAppointment(appointment)}
                                                title="Update"
                                              >
                                                <i className="fas fa-edit"></i> Update
                                              </button>
                                              <button 
                                                className="btn-appointment-delete" 
                                                onClick={() => handleDeleteAppointment(appointment._id || appointment.id)}
                                                title="Delete"
                                              >
                                                <i className="fas fa-trash"></i> Delete
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })
                                  )}
                                </tbody>
                              </table>
              </div>

              {/* Add/Edit Appointment Modal */}
              {showAppointmentModal && (
                <div className="modal-overlay" onClick={() => setShowAppointmentModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>{editingAppointment ? 'Edit Appointment' : 'Add New Appointment'}</h3>
                      <button className="modal-close" onClick={() => {
                        setShowAppointmentModal(false);
                        setEditingAppointment(null);
                      }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleAppointmentSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Appointment ID</label>
                          <input
                            type="text"
                            value={appointmentForm.appointmentId || (editingAppointment?.appointmentId || `APT${String(appointments.length + 1).padStart(4, '0')}`)}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentId: e.target.value })}
                            placeholder="Auto-generated if left empty"
                            disabled={!!editingAppointment}
                            style={editingAppointment ? { backgroundColor: '#f5f5f5', cursor: 'not-allowed' } : {}}
                          />
                        </div>
                        <div className="form-group">
                          <label>Patient Name *</label>
                          <select
                            value={appointmentForm.patientName}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, patientName: e.target.value })}
                            required
                          >
                            <option value="">Select Patient</option>
                            {patients.map((patient) => (
                              <option key={patient._id} value={patient.name}>
                                {patient.name} ({patient.patientId})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Phone Number *</label>
                          <input
                            type="tel"
                            value={appointmentForm.phone}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, phone: e.target.value })}
                            placeholder="Enter phone number"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            value={appointmentForm.email}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, email: e.target.value })}
                            placeholder="Enter email address"
                          />
                        </div>
                        <div className="form-group">
                          <label>Doctor Name *</label>
                          <select
                            value={appointmentForm.doctorName}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, doctorName: e.target.value })}
                            required
                          >
                            <option value="">Select Doctor</option>
                            {doctors.map((doctor) => (
                              <option key={doctor._id} value={doctor.name}>
                                {doctor.name} ({doctor.doctorId})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Date *</label>
                          <input
                            type="date"
                            value={appointmentForm.date}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, date: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Time *</label>
                          <input
                            type="time"
                            value={appointmentForm.time}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, time: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Status</label>
                          <select
                            value={appointmentForm.status}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, status: e.target.value })}
                          >
                            <option value="Scheduled">Scheduled</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div className="form-group full-width">
                          <label>Reason</label>
                          <textarea
                            value={appointmentForm.reason}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, reason: e.target.value })}
                            rows="2"
                            placeholder="Enter reason for appointment"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Notes</label>
                          <textarea
                            value={appointmentForm.notes}
                            onChange={(e) => setAppointmentForm({ ...appointmentForm, notes: e.target.value })}
                            rows="3"
                            placeholder="Enter additional notes or instructions"
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowAppointmentModal(false);
                          setEditingAppointment(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingAppointment ? 'Update Appointment' : 'Add Appointment'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'services' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-concierge-bell"></i>
                  <h2>Services Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowServiceModal(true)}>
                    <i className="fas fa-plus"></i> Add Service
                  </button>
                  <button className="btn-export pdf" onClick={exportServicesToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportServicesToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportServicesToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="filter-search-container">
                <div className="search-group" style={{ flex: 1 }}>
                  <i className="fas fa-search search-icon"></i>
                  <input
                    type="text"
                    placeholder="🔍 Search services by name, model, or description..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    className="search-input"
                  />
                </div>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '120px' }} />
                    <col style={{ width: 'auto' }} />
                    <col style={{ width: '100px' }} />
                    <col style={{ width: '150px' }} />
                    <col style={{ width: 'auto' }} />
                    <col style={{ width: '150px' }} />
                    <col style={{ width: '120px' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', paddingLeft: '20px' }}><i className="fas fa-hashtag"></i> Serial No</th>
                      <th style={{ textAlign: 'left' }}>Service Name</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-percentage"></i> Tax (%)</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-rupee-sign"></i> Price (Rs.)</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-align-left"></i> Description</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-tag"></i> Service Model</th>
                      <th style={{ textAlign: 'center' }}><i className="fas fa-tools"></i> Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredServices.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="no-records">
                          No services found. Click "Add Service" to create a new service.
                        </td>
                      </tr>
                    ) : (
                      filteredServices.map((service, index) => (
                        <tr key={service._id || service.id}>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle', paddingLeft: '20px' }}>{service.serviceId || `SRV${String(index + 1).padStart(4, '0')}`}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}><strong>{service.serviceName}</strong></td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{service.tax ? `${service.tax}%` : '0%'}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}><strong>Rs. {service.price?.toLocaleString()}</strong></td>
                          <td style={{ textAlign: 'left', whiteSpace: 'normal', verticalAlign: 'middle', padding: '12px' }}>{service.description || '-'}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{service.serviceModel || '-'}</td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                              <button 
                                className="btn-service-edit" 
                                onClick={() => handleEditService(service)}
                                title="Edit Service"
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>
                              <button 
                                className="btn-service-delete" 
                                onClick={() => handleDeleteService(service._id || service.id)}
                                title="Delete Service"
                              >
                                <i className="fas fa-trash-alt"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Service Modal */}
              {showServiceModal && (
                <div className="modal-overlay" onClick={() => setShowServiceModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>{editingService ? 'Edit Service' : 'Add New Service'}</h3>
                      <button className="modal-close" onClick={() => {
                        setShowServiceModal(false);
                        setEditingService(null);
                      }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleServiceSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Service ID</label>
                          <input
                            type="text"
                            value={editingService ? editingService.serviceId : getNextServiceId()}
                            disabled
                            style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                          />
                        </div>
                        <div className="form-group">
                          <label>Service Name *</label>
                          <input
                            type="text"
                            value={serviceForm.serviceName}
                            onChange={(e) => setServiceForm({ ...serviceForm, serviceName: e.target.value })}
                            required
                            placeholder="Enter service name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Tax (%)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={serviceForm.tax}
                            onChange={(e) => setServiceForm({ ...serviceForm, tax: e.target.value })}
                            placeholder="e.g., 18"
                          />
                        </div>
                        <div className="form-group">
                          <label>Price (Rs.) *</label>
                          <input
                            type="number"
                            step="0.01"
                            value={serviceForm.price}
                            onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                            required
                            placeholder="Enter price"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Service Model</label>
                          <input
                            type="text"
                            value={serviceForm.serviceModel}
                            onChange={(e) => setServiceForm({ ...serviceForm, serviceModel: e.target.value })}
                            placeholder="e.g., Standard, Premium, Deluxe"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Description</label>
                          <textarea
                            value={serviceForm.description}
                            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                            rows="4"
                            placeholder="Enter service description"
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowServiceModal(false);
                          setEditingService(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingService ? 'Update Service' : 'Add Service'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-cog"></i>
                  <h2>Settings</h2>
                </div>
              </div>

              <div className="settings-container">
                {/* Profile Settings */}
                <div className="settings-card">
                  <h3>
                    <i className="fas fa-user"></i> Profile Settings
                  </h3>
                  <div className="profile-picture-section">
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      <i className="fas fa-camera"></i> Profile Picture
                    </label>
                    <div className="profile-picture-wrapper">
                      <div className="profile-picture-preview">
                        {profilePicturePreview ? (
                          <img src={profilePicturePreview} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <i className="fas fa-user" style={{ fontSize: '32px', color: '#9ca3af' }}></i>
                        )}
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleProfilePictureChange}
                        style={{ display: 'none' }}
                        id="profilePictureInput"
                      />
                      <div className="profile-picture-actions">
                        <label htmlFor="profilePictureInput" className="btn btn-primary" style={{ padding: '8px 16px', cursor: 'pointer' }}>
                          <i className="fas fa-upload"></i> Upload New Picture
                        </label>
                        {profilePicturePreview && (
                          <button 
                            type="button"
                            onClick={handleRemoveProfilePicture}
                            className="btn btn-secondary"
                            style={{ padding: '8px 16px' }}
                          >
                            <i className="fas fa-trash"></i> Remove
                          </button>
                        )}
                      </div>
                      <span className="profile-picture-hint">Recommended: Square image, max 2MB</span>
                    </div>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="settings-card">
                  <h3>
                    <i className="fas fa-shield-alt"></i> Security Settings
                  </h3>
                  <form onSubmit={handlePasswordChange}>
                    <div className="form-grid">
                      <div className="form-group full-width">
                        <label>Current Password</label>
                        <input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          placeholder="Enter current password"
                        />
                      </div>
                      <div className="form-group">
                        <label>New Password</label>
                        <input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          placeholder="Enter new password"
                        />
                      </div>
                      <div className="form-group">
                        <label>Confirm New Password</label>
                        <input
                          type="password"
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          placeholder="Confirm new password"
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '12px' }}>
                      <i className="fas fa-save"></i> Save Settings
                    </button>
                  </form>
                </div>

                {/* General Settings */}
                <div className="settings-card">
                  <h3>
                    <i className="fas fa-cogs"></i> General Settings
                  </h3>
                  <form onSubmit={handleSettingsSubmit}>
                    <div className="form-grid">
                      <div className="form-group">
                        <label><i className="fas fa-hospital"></i> Hospital Name *</label>
                        <input
                          type="text"
                          value={settings.hospitalName}
                          onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })}
                          placeholder="MediCare Clinic"
                        />
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-phone"></i> Phone Number *</label>
                        <input
                          type="tel"
                          value={settings.phoneNumber}
                          onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })}
                          placeholder="Enter phone number"
                        />
                      </div>
                      <div className="form-group full-width">
                        <label><i className="fas fa-map-marker-alt"></i> Address *</label>
                        <textarea
                          value={settings.address}
                          onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                          rows="2"
                          placeholder="Enter hospital address"
                        />
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-envelope"></i> Email *</label>
                        <input
                          type="email"
                          value={settings.email}
                          onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                          placeholder="Enter email address"
                        />
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-hashtag"></i> Hospital Code *</label>
                        <input
                          type="text"
                          value={settings.hospitalCode}
                          onChange={(e) => setSettings({ ...settings, hospitalCode: e.target.value })}
                          placeholder="MC001"
                        />
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-language"></i> Language *</label>
                        <select
                          value={settings.language}
                          onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        >
                          <option value="English">English</option>
                          <option value="Spanish">Spanish</option>
                          <option value="French">French</option>
                          <option value="German">German</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-clock"></i> Time Zone *</label>
                        <select
                          value={settings.timezone}
                          onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        >
                          <option value="UTC">UTC (Coordinated Universal Time)</option>
                          <option value="EST">EST (Eastern Standard Time)</option>
                          <option value="PST">PST (Pacific Standard Time)</option>
                          <option value="GMT">GMT (Greenwich Mean Time)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-calendar"></i> Date Format *</label>
                        <select
                          value={settings.dateFormat}
                          onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })}
                        >
                          <option value="DD/MM/YYYY">DD/MM/YYYY (e.g., 31/12/2024)</option>
                          <option value="MM/DD/YYYY">MM/DD/YYYY (e.g., 12/31/2024)</option>
                          <option value="YYYY-MM-DD">YYYY-MM-DD (e.g., 2024-12-31)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-clock"></i> Time Format *</label>
                        <select
                          value={settings.timeFormat}
                          onChange={(e) => setSettings({ ...settings, timeFormat: e.target.value })}
                        >
                          <option value="12 Hour">12 Hour Format (e.g., 03:45 PM)</option>
                          <option value="24 Hour">24 Hour Format (e.g., 15:45)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-rupee-sign"></i> Currency *</label>
                        <select
                          value={settings.currency}
                          onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                          disabled
                          style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                        >
                          <option value="PKR">PKR - Pakistani Rupee</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-credit-card"></i> Credit Limit</label>
                        <input
                          type="number"
                          value={settings.creditLimit}
                          onChange={(e) => setSettings({ ...settings, creditLimit: e.target.value })}
                          placeholder="Enter credit limit"
                        />
                      </div>
                      <div className="form-group">
                        <label><i className="fas fa-user-md"></i> Doctor Restriction Mode</label>
                        <select
                          value={settings.doctorRestrictionMode}
                          onChange={(e) => setSettings({ ...settings, doctorRestrictionMode: e.target.value })}
                        >
                          <option value="None">None - No Restrictions</option>
                          <option value="Partial">Partial - Limited Access</option>
                          <option value="Full">Full - Complete Restriction</option>
                        </select>
                      </div>
                      <div className="form-group full-width">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={settings.superadminVisibility}
                            onChange={(e) => setSettings({ ...settings, superadminVisibility: e.target.checked })}
                            style={{ width: '18px', height: '18px' }}
                          />
                          <div>
                            <div style={{ fontWeight: '500' }}><i className="fas fa-eye"></i> Superadmin Visibility</div>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>Allow superadmin options in interface</div>
                          </div>
                        </label>
                      </div>
                    </div>
                    <div className="settings-actions">
                      <button type="submit" className="btn btn-primary">
                        <i className="fas fa-save"></i> Save General Settings
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => loadSettings()}>
                        <i className="fas fa-undo"></i> Reset to Default
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'doctors' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-user-md"></i>
                  <h2>Doctor Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowDoctorModal(true)}>
                    <i className="fas fa-user-plus"></i> Add Doctor
                  </button>
                  <button className="btn-export pdf" onClick={exportDoctorsToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportDoctorsToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportDoctorsToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '15%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', paddingLeft: '20px' }}><i className="fas fa-id-badge"></i> DOCTOR ID</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-user-md"></i> NAME</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-phone"></i> PHONE</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-stethoscope"></i> SPECIALIZATION</th>
                      <th style={{ textAlign: 'right' }}><i className="fas fa-money-bill-wave"></i> CONSULTATION FEE</th>
                      <th style={{ textAlign: 'center' }}><i className="fas fa-tools"></i> ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDoctors.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="no-records">
                          No doctor records found. Click "Add Doctor" to create a new record.
                        </td>
                      </tr>
                    ) : (
                      filteredDoctors.map((doctor) => (
                        <tr key={doctor._id || doctor.id}>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle', paddingLeft: '20px' }}>{doctor.doctorId || `DOC${doctor._id?.slice(-4)}`}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}><strong>{doctor.name}</strong></td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{doctor.phone || '-'}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{doctor.specialization}</td>
                          <td style={{ textAlign: 'right', verticalAlign: 'middle' }}><strong>Rs. {doctor.consultationFee?.toLocaleString()}</strong></td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                              <button 
                                className="btn-doctor-edit" 
                                onClick={() => handleEditDoctor(doctor)}
                                title="Edit Doctor"
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>
                              <button 
                                className="btn-doctor-delete" 
                                onClick={() => handleDeleteDoctor(doctor._id || doctor.id)}
                                title="Delete Doctor"
                              >
                                <i className="fas fa-trash-alt"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>


              {/* Add/Edit Doctor Modal */}
              {showDoctorModal && (
                <div className="modal-overlay" onClick={() => setShowDoctorModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
                      <button className="modal-close" onClick={() => {
                        setShowDoctorModal(false);
                        setEditingDoctor(null);
                      }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleDoctorSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Doctor ID *</label>
                          <input
                            type="text"
                            value={doctorForm.doctorId}
                            onChange={(e) => setDoctorForm({ ...doctorForm, doctorId: e.target.value })}
                            required
                            placeholder="Enter doctor ID (e.g., DOC0001)"
                            disabled={editingDoctor ? true : false}
                            style={{ backgroundColor: editingDoctor ? '#f3f4f6' : 'white', cursor: editingDoctor ? 'not-allowed' : 'text' }}
                          />
                        </div>
                        <div className="form-group">
                          <label>Full Name *</label>
                          <input
                            type="text"
                            value={doctorForm.name}
                            onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                            required
                            placeholder="Enter doctor name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Specialization *</label>
                          <select
                            value={doctorForm.specialization}
                            onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
                            required
                          >
                            <option value="">Select Specialization</option>
                            <option value="General Physician">General Physician</option>
                            <option value="Cardiologist">Cardiologist</option>
                            <option value="Pediatrician">Pediatrician</option>
                            <option value="Dermatologist">Dermatologist</option>
                            <option value="Orthopedic">Orthopedic</option>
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
                          <label>Qualification *</label>
                          <input
                            type="text"
                            value={doctorForm.qualification}
                            onChange={(e) => setDoctorForm({ ...doctorForm, qualification: e.target.value })}
                            required
                            placeholder="e.g., MBBS, MD"
                          />
                        </div>
                        <div className="form-group">
                          <label>Experience (Years)</label>
                          <input
                            type="number"
                            value={doctorForm.experience}
                            onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                            min="0"
                            placeholder="Years of experience"
                          />
                        </div>
                        <div className="form-group">
                          <label>Consultation Fee (Rs.) *</label>
                          <input
                            type="number"
                            value={doctorForm.consultationFee}
                            onChange={(e) => setDoctorForm({ ...doctorForm, consultationFee: e.target.value })}
                            required
                            min="0"
                            placeholder="Enter consultation fee"
                          />
                        </div>
                        <div className="form-group">
                          <label>Phone</label>
                          <input
                            type="tel"
                            value={doctorForm.phone}
                            onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                            placeholder="Enter phone number"
                          />
                        </div>
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            value={doctorForm.email}
                            onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                            placeholder="Enter email address"
                          />
                        </div>
                        <div className="form-group">
                          <label>Schedule</label>
                          <input
                            type="text"
                            value={doctorForm.schedule}
                            onChange={(e) => setDoctorForm({ ...doctorForm, schedule: e.target.value })}
                            placeholder="e.g., Mon-Fri 9AM-5PM"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Address</label>
                          <textarea
                            value={doctorForm.address}
                            onChange={(e) => setDoctorForm({ ...doctorForm, address: e.target.value })}
                            rows="3"
                            placeholder="Enter full address"
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowDoctorModal(false);
                          setEditingDoctor(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingDoctor ? 'Update Doctor' : 'Add Doctor'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="content-section">
              <h2>Appointments Management</h2>
              <p>Appointment management features will be displayed here.</p>
            </div>
          )}

          {activeTab === 'financial' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-database"></i>
                  <h2>Financial</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowIncomeModal(true)}>
                    <i className="fas fa-plus-circle"></i> Add Income
                  </button>
                  <button className="btn-add-expense" onClick={() => setShowExpenseModal(true)}>
                    <i className="fas fa-minus-circle"></i> Add Expense
                  </button>
                  <button className="btn-export pdf" onClick={exportToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              <div className="financial-tabs">
                <button
                  className={`tab-btn ${financialTab === 'income' ? 'active' : ''}`}
                  onClick={() => setFinancialTab('income')}
                >
                  <i className="fas fa-arrow-up"></i> Income
                </button>
                <button
                  className={`tab-btn ${financialTab === 'expenses' ? 'active' : ''}`}
                  onClick={() => setFinancialTab('expenses')}
                >
                  <i className="fas fa-arrow-down"></i> Expenses
                </button>
              </div>

              <div className="financial-table-container">
                <table className="financial-table">
                  <thead>
                    <tr>
                      <th>HEAD</th>
                      <th>NAME</th>
                      <th>INVOICE #</th>
                      <th>DATE</th>
                      <th>AMOUNT (RS.)</th>
                      <th>DOCUMENT</th>
                      <th>DESCRIPTION</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financialTab === 'income' && incomeRecords.length === 0 && (
                      <tr>
                        <td colSpan="8" className="no-records">No income records</td>
                      </tr>
                    )}
                    {financialTab === 'income' && incomeRecords.map((record) => (
                      <tr key={record._id || record.id}>
                        <td>{record.head}</td>
                        <td>{record.name}</td>
                        <td>{record.invoiceNumber}</td>
                        <td>{new Date(record.date).toLocaleDateString()}</td>
                        <td className="amount">Rs. {record.amount}</td>
                        <td>
                          {record.document ? (
                            <a href={record.document} target="_blank" rel="noopener noreferrer" className="doc-link">
                              <i className="fas fa-file-alt"></i> View
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>{record.description}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                            <button
                              className="btn-financial-edit"
                              onClick={() => console.log('Edit income:', record._id)}
                              title="Edit Income"
                            >
                              <i className="fas fa-edit"></i> Update
                            </button>
                            <button
                              className="btn-financial-delete"
                              onClick={() => handleDeleteIncome(record._id || record.id)}
                              title="Delete Income"
                            >
                              <i className="fas fa-trash-alt"></i> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {financialTab === 'expenses' && expenseRecords.length === 0 && (
                      <tr>
                        <td colSpan="8" className="no-records">No expense records</td>
                      </tr>
                    )}
                    {financialTab === 'expenses' && expenseRecords.map((record) => (
                      <tr key={record._id || record.id}>
                        <td>{record.head}</td>
                        <td>{record.name}</td>
                        <td>{record.invoiceNumber}</td>
                        <td>{new Date(record.date).toLocaleDateString()}</td>
                        <td className="amount expense">Rs. {record.amount}</td>
                        <td>
                          {record.document ? (
                            <a href={record.document} target="_blank" rel="noopener noreferrer" className="doc-link">
                              <i className="fas fa-file-alt"></i> View
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>{record.description}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                            <button
                              className="btn-financial-edit"
                              onClick={() => console.log('Edit expense:', record._id)}
                              title="Edit Expense"
                            >
                              <i className="fas fa-edit"></i> Update
                            </button>
                            <button
                              className="btn-financial-delete"
                              onClick={() => handleDeleteExpense(record._id || record.id)}
                              title="Delete Expense"
                            >
                              <i className="fas fa-trash-alt"></i> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Income Modal */}
              {showIncomeModal && (
                <div className="modal-overlay" onClick={() => setShowIncomeModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>Add Income</h3>
                      <button className="modal-close" onClick={() => setShowIncomeModal(false)}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleIncomeSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Head *</label>
                          <input
                            type="text"
                            value={incomeForm.head}
                            onChange={(e) => setIncomeForm({ ...incomeForm, head: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Name *</label>
                          <input
                            type="text"
                            value={incomeForm.name}
                            onChange={(e) => setIncomeForm({ ...incomeForm, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Invoice Number</label>
                          <input
                            type="text"
                            value={incomeForm.invoiceNumber}
                            onChange={(e) => setIncomeForm({ ...incomeForm, invoiceNumber: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Date *</label>
                          <input
                            type="date"
                            value={incomeForm.date}
                            onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Amount (Rs.) *</label>
                          <input
                            type="number"
                            value={incomeForm.amount}
                            onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                            required
                            min="0"
                          />
                        </div>
                        <div className="form-group">
                          <label>Document</label>
                          <input
                            type="file"
                            onChange={(e) => setIncomeForm({ ...incomeForm, document: e.target.files[0] })}
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Description</label>
                          <textarea
                            value={incomeForm.description}
                            onChange={(e) => setIncomeForm({ ...incomeForm, description: e.target.value })}
                            rows="3"
                          ></textarea>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={() => setShowIncomeModal(false)}>
                          Cancel
                        </button>
                        <button type="submit" className="btn-submit">
                          Add Income
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Expense Modal */}
              {showExpenseModal && (
                <div className="modal-overlay" onClick={() => setShowExpenseModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>Add Expense</h3>
                      <button className="modal-close" onClick={() => setShowExpenseModal(false)}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleExpenseSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Head *</label>
                          <input
                            type="text"
                            value={expenseForm.head}
                            onChange={(e) => setExpenseForm({ ...expenseForm, head: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Name *</label>
                          <input
                            type="text"
                            value={expenseForm.name}
                            onChange={(e) => setExpenseForm({ ...expenseForm, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Invoice Number</label>
                          <input
                            type="text"
                            value={expenseForm.invoiceNumber}
                            onChange={(e) => setExpenseForm({ ...expenseForm, invoiceNumber: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Date *</label>
                          <input
                            type="date"
                            value={expenseForm.date}
                            onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Amount (Rs.) *</label>
                          <input
                            type="number"
                            value={expenseForm.amount}
                            onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                            required
                            min="0"
                          />
                        </div>
                        <div className="form-group">
                          <label>Document</label>
                          <input
                            type="file"
                            onChange={(e) => setExpenseForm({ ...expenseForm, document: e.target.files[0] })}
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Description</label>
                          <textarea
                            value={expenseForm.description}
                            onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                            rows="3"
                          ></textarea>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn-cancel" onClick={() => setShowExpenseModal(false)}>
                          Cancel
                        </button>
                        <button type="submit" className="btn-submit">
                          Add Expense
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'employees' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-users"></i>
                  <h2>Employee Management</h2>
                </div>
                <div className="financial-actions">
                  <button className="btn-add-income" onClick={() => setShowEmployeeModal(true)}>
                    <i className="fas fa-user-plus"></i> Add Employee
                  </button>
                  <button className="btn-export pdf" onClick={exportEmployeesToPDF}>
                    <i className="fas fa-file-pdf"></i> PDF
                  </button>
                  <button className="btn-export csv" onClick={exportEmployeesToCSV}>
                    <i className="fas fa-file-csv"></i> CSV
                  </button>
                  <button className="btn-export excel" onClick={exportEmployeesToExcel}>
                    <i className="fas fa-file-excel"></i> Excel
                  </button>
                </div>
              </div>

              {/* Employee Table */}
              <div className="financial-table-container">
                <table className="financial-table">
                  <colgroup>
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '15%' }} />
                    <col style={{ width: '18%' }} />
                    <col style={{ width: '20%' }} />
                    <col style={{ width: '15%' }} />
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', paddingLeft: '20px' }}><i className="fas fa-id-badge"></i> EMPLOYEE ID</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-user"></i> NAME</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-phone"></i> PHONE</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-briefcase"></i> DESIGNATION</th>
                      <th style={{ textAlign: 'left' }}><i className="fas fa-building"></i> DEPARTMENT</th>
                      <th style={{ textAlign: 'center' }}><i className="fas fa-cogs"></i> ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="no-records">
                          No employee records found. Click "Add Employee" to create a new record.
                        </td>
                      </tr>
                    ) : (
                      employees.map((employee) => (
                        <tr key={employee._id || employee.id}>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle', paddingLeft: '20px' }}>{employee.employeeId}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}><strong>{employee.name}</strong></td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{employee.phone || '-'}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{employee.designation}</td>
                          <td style={{ textAlign: 'left', verticalAlign: 'middle' }}>{employee.department}</td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                              <button 
                                className="btn-employee-edit" 
                                onClick={() => handleEditEmployee(employee)}
                                title="Edit Employee"
                              >
                                <i className="fas fa-edit"></i> Edit
                              </button>
                              <button 
                                className="btn-employee-delete" 
                                onClick={() => handleDeleteEmployee(employee._id || employee.id)}
                                title="Delete Employee"
                              >
                                <i className="fas fa-trash-alt"></i> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add/Edit Employee Modal */}
              {showEmployeeModal && (
                <div className="modal-overlay" onClick={() => setShowEmployeeModal(false)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                      <h3>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
                      <button className="modal-close" onClick={() => {
                        setShowEmployeeModal(false);
                        setEditingEmployee(null);
                      }}>
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    <form onSubmit={handleEmployeeSubmit}>
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Employee ID *</label>
                          <input
                            type="text"
                            value={employeeForm.employeeId}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, employeeId: e.target.value })}
                            required
                            placeholder="e.g., EMP0001"
                          />
                        </div>
                        <div className="form-group">
                          <label>Full Name *</label>
                          <input
                            type="text"
                            value={employeeForm.name}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                            required
                            placeholder="Enter full name"
                          />
                        </div>
                        <div className="form-group">
                          <label>Department *</label>
                          <select
                            value={employeeForm.department}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, department: e.target.value })}
                            required
                          >
                            <option value="">Select Department</option>
                            <option value="Administration">Administration</option>
                            <option value="Nursing">Nursing</option>
                            <option value="Laboratory">Laboratory</option>
                            <option value="Pharmacy">Pharmacy</option>
                            <option value="Radiology">Radiology</option>
                            <option value="Reception">Reception</option>
                            <option value="Housekeeping">Housekeeping</option>
                            <option value="Security">Security</option>
                            <option value="IT">IT</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Designation *</label>
                          <input
                            type="text"
                            value={employeeForm.designation}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, designation: e.target.value })}
                            required
                            placeholder="e.g., Manager, Nurse, Technician"
                          />
                        </div>
                        <div className="form-group">
                          <label>Salary (Rs.) *</label>
                          <input
                            type="number"
                            value={employeeForm.salary}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, salary: e.target.value })}
                            required
                            min="0"
                            placeholder="Enter salary amount"
                          />
                        </div>
                        <div className="form-group">
                          <label>Joining Date *</label>
                          <input
                            type="date"
                            value={employeeForm.joiningDate}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, joiningDate: e.target.value })}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Phone</label>
                          <input
                            type="tel"
                            value={employeeForm.phone}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                            placeholder="Enter phone number"
                          />
                        </div>
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            value={employeeForm.email}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                            placeholder="Enter email address"
                          />
                        </div>
                        <div className="form-group full-width">
                          <label>Address</label>
                          <textarea
                            value={employeeForm.address}
                            onChange={(e) => setEmployeeForm({ ...employeeForm, address: e.target.value })}
                            rows="3"
                            placeholder="Enter full address"
                          />
                        </div>
                      </div>
                      <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => {
                          setShowEmployeeModal(false);
                          setEditingEmployee(null);
                        }}>
                          Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                          {editingEmployee ? 'Update Employee' : 'Add Employee'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payroll Modal */}
          {showPayrollModal && (
            <div className="modal-overlay" onClick={() => setShowPayrollModal(false)}>
              <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1100px' }}>
                <div className="modal-header" style={{ 
                  background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                  padding: '32px 40px'
                }}>
                  <h2 style={{ 
                    margin: 0, 
                    fontSize: '28px', 
                    fontWeight: '700',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <i className="fas fa-money-check-alt"></i> Generate Payroll Report
                  </h2>
                  <button 
                    className="close-btn" 
                    onClick={() => setShowPayrollModal(false)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      color: 'white',
                      fontSize: '20px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <form onSubmit={handlePayrollSubmit} style={{ padding: '40px' }}>
                  {/* Employee Information Section */}
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600', 
                      color: '#1f2937',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '2px solid #ef4444'
                    }}>
                      <i className="fas fa-user-circle" style={{ color: '#ef4444' }}></i>
                      Employee Information
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '24px' 
                    }}>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-id-card" style={{ color: '#ef4444' }}></i> 
                          Employee ID <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={payrollForm.employeeId}
                          onChange={(e) => setPayrollForm({ ...payrollForm, employeeId: e.target.value })}
                          placeholder="e.g., EMP001"
                          required
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-user" style={{ color: '#ef4444' }}></i> 
                          Full Name <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          value={payrollForm.name}
                          onChange={(e) => setPayrollForm({ ...payrollForm, name: e.target.value })}
                          placeholder="Enter full name"
                          required
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-phone" style={{ color: '#ef4444' }}></i> 
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={payrollForm.phone}
                          onChange={(e) => setPayrollForm({ ...payrollForm, phone: e.target.value })}
                          placeholder="(123) 456-7890"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-envelope" style={{ color: '#ef4444' }}></i> 
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={payrollForm.email}
                          onChange={(e) => setPayrollForm({ ...payrollForm, email: e.target.value })}
                          placeholder="employee@example.com"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-briefcase" style={{ color: '#ef4444' }}></i> 
                          Designation
                        </label>
                        <input
                          type="text"
                          value={payrollForm.designation}
                          onChange={(e) => setPayrollForm({ ...payrollForm, designation: e.target.value })}
                          placeholder="e.g., Senior Developer"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-user-tag" style={{ color: '#ef4444' }}></i> 
                          Role
                        </label>
                        <input
                          type="text"
                          value={payrollForm.role}
                          onChange={(e) => setPayrollForm({ ...payrollForm, role: e.target.value })}
                          placeholder="e.g., Full Stack Developer"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payroll Details Section */}
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600', 
                      color: '#1f2937',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '2px solid #ef4444'
                    }}>
                      <i className="fas fa-calendar-check" style={{ color: '#ef4444' }}></i>
                      Payroll Details
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '24px' 
                    }}>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-calendar" style={{ color: '#ef4444' }}></i> 
                          Payroll Date
                        </label>
                        <input
                          type="date"
                          value={payrollForm.payrollDate}
                          onChange={(e) => setPayrollForm({ ...payrollForm, payrollDate: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-calendar-alt" style={{ color: '#ef4444' }}></i> 
                          Payroll Month
                        </label>
                        <input
                          type="month"
                          value={payrollForm.payrollMonth}
                          onChange={(e) => setPayrollForm({ ...payrollForm, payrollMonth: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Salary Information Section */}
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600', 
                      color: '#1f2937',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '2px solid #ef4444'
                    }}>
                      <i className="fas fa-dollar-sign" style={{ color: '#ef4444' }}></i>
                      Salary Information
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '24px' 
                    }}>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-money-bill-wave" style={{ color: '#ef4444' }}></i> 
                          Base Salary <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="number"
                          value={payrollForm.salary}
                          onChange={(e) => setPayrollForm({ ...payrollForm, salary: e.target.value })}
                          placeholder="Enter base salary"
                          required
                          min="0"
                          step="0.01"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-minus-circle" style={{ color: '#ef4444' }}></i> 
                          Deduction Amount
                        </label>
                        <input
                          type="number"
                          value={payrollForm.deduction}
                          onChange={(e) => setPayrollForm({ ...payrollForm, deduction: e.target.value })}
                          placeholder="Enter deduction (if any)"
                          min="0"
                          step="0.01"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Method Section */}
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600', 
                      color: '#1f2937',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '2px solid #ef4444'
                    }}>
                      <i className="fas fa-credit-card" style={{ color: '#ef4444' }}></i>
                      Payment Method
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '24px' 
                    }}>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-hand-holding-usd" style={{ color: '#ef4444' }}></i> 
                          Payment Type
                        </label>
                        <select
                          value={payrollForm.paymentType}
                          onChange={(e) => setPayrollForm({ ...payrollForm, paymentType: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none',
                            background: 'white'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        >
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Cash">Cash</option>
                          <option value="Cheque">Cheque</option>
                          <option value="Online Transfer">Online Transfer</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-exchange-alt" style={{ color: '#ef4444' }}></i> 
                          Transfer Method
                        </label>
                        <select
                          value={payrollForm.paymentTransfer}
                          onChange={(e) => setPayrollForm({ ...payrollForm, paymentTransfer: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none',
                            background: 'white'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        >
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Cash">Cash</option>
                          <option value="Cheque">Cheque</option>
                          <option value="Online Transfer">Online Transfer</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Bank Details Section */}
                  <div style={{ marginBottom: '32px' }}>
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600', 
                      color: '#1f2937',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      paddingBottom: '12px',
                      borderBottom: '2px solid #ef4444'
                    }}>
                      <i className="fas fa-university" style={{ color: '#ef4444' }}></i>
                      Bank Details
                    </h3>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                      gap: '24px' 
                    }}>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-building" style={{ color: '#ef4444' }}></i> 
                          Bank Name
                        </label>
                        <input
                          type="text"
                          value={payrollForm.bankName}
                          onChange={(e) => setPayrollForm({ ...payrollForm, bankName: e.target.value })}
                          placeholder="Enter bank name"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                      <div className="form-group">
                        <label style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#374151',
                          marginBottom: '8px'
                        }}>
                          <i className="fas fa-hashtag" style={{ color: '#ef4444' }}></i> 
                          Account Number
                        </label>
                        <input
                          type="text"
                          value={payrollForm.accountNumber}
                          onChange={(e) => setPayrollForm({ ...payrollForm, accountNumber: e.target.value })}
                          placeholder="Enter account number"
                          style={{
                            width: '100%',
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '14px',
                            transition: 'all 0.3s ease',
                            outline: 'none'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#ef4444'}
                          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Salary Calculation Summary */}
                  {payrollForm.salary && (
                    <div style={{ 
                      background: 'linear-gradient(135deg, #fef3f2 0%, #fee2e2 100%)', 
                      padding: '24px', 
                      borderRadius: '16px', 
                      marginBottom: '32px',
                      border: '2px solid #fecaca',
                      boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)'
                    }}>
                      <h4 style={{ 
                        margin: '0 0 20px 0', 
                        color: '#991b1b',
                        fontSize: '16px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}>
                        <i className="fas fa-calculator"></i> Salary Breakdown
                      </h4>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                        gap: '20px' 
                      }}>
                        <div style={{ 
                          background: 'white', 
                          padding: '20px', 
                          borderRadius: '12px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                          border: '2px solid #dbeafe'
                        }}>
                          <p style={{ 
                            margin: '0 0 8px 0', 
                            color: '#64748b', 
                            fontSize: '13px',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            Base Salary
                          </p>
                          <p style={{ 
                            margin: 0, 
                            fontWeight: '700', 
                            fontSize: '24px', 
                            color: '#0369a1',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            <i className="fas fa-rupee-sign" style={{ fontSize: '18px' }}></i>
                            {parseFloat(payrollForm.salary || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                        <div style={{ 
                          background: 'white', 
                          padding: '20px', 
                          borderRadius: '12px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                          border: '2px solid #fee2e2'
                        }}>
                          <p style={{ 
                            margin: '0 0 8px 0', 
                            color: '#64748b', 
                            fontSize: '13px',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            Deductions
                          </p>
                          <p style={{ 
                            margin: 0, 
                            fontWeight: '700', 
                            fontSize: '24px', 
                            color: '#dc2626',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            <i className="fas fa-minus-circle" style={{ fontSize: '18px' }}></i>
                            {parseFloat(payrollForm.deduction || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                        <div style={{ 
                          background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', 
                          padding: '20px', 
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
                          border: '2px solid #34d399'
                        }}>
                          <p style={{ 
                            margin: '0 0 8px 0', 
                            color: 'rgba(255,255,255,0.9)', 
                            fontSize: '13px',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            Net Salary
                          </p>
                          <p style={{ 
                            margin: 0, 
                            fontWeight: '800', 
                            fontSize: '28px', 
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
                          }}>
                            <i className="fas fa-rupee-sign" style={{ fontSize: '22px' }}></i>
                            {(parseFloat(payrollForm.salary || 0) - parseFloat(payrollForm.deduction || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '16px', 
                    justifyContent: 'flex-end',
                    paddingTop: '20px',
                    borderTop: '2px solid #f3f4f6'
                  }}>
                    <button 
                      type="button" 
                      onClick={() => setShowPayrollModal(false)}
                      style={{
                        padding: '14px 32px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '10px',
                        background: 'white',
                        color: '#6b7280',
                        fontSize: '15px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f9fafb';
                        e.currentTarget.style.borderColor = '#d1d5db';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'white';
                        e.currentTarget.style.borderColor = '#e5e7eb';
                      }}
                    >
                      <i className="fas fa-times"></i> Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={reportLoading}
                      style={{
                        padding: '14px 32px',
                        border: 'none',
                        borderRadius: '10px',
                        background: reportLoading ? '#fca5a5' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        color: 'white',
                        fontSize: '15px',
                        fontWeight: '600',
                        cursor: reportLoading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: reportLoading ? 'none' : '0 4px 12px rgba(239, 68, 68, 0.3)',
                        opacity: reportLoading ? 0.6 : 1
                      }}
                      onMouseEnter={(e) => {
                        if (!reportLoading) {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!reportLoading) {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
                        }
                      }}
                    >
                      <i className={reportLoading ? "fas fa-spinner fa-spin" : "fas fa-file-pdf"}></i> 
                      {reportLoading ? 'Generating...' : 'Generate PDF Report'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="financial-section">
              <div className="financial-header">
                <div className="financial-title">
                  <i className="fas fa-chart-bar"></i>
                  <h2>Reports</h2>
                </div>
              </div>

              {/* Report Cards */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                gap: '20px', 
                marginBottom: '30px' 
              }}>
                {/* Patient Reports Card */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '15px',
                  padding: '30px',
                  color: 'white',
                  boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Patient Reports</h3>
                    <i className="fas fa-user-injured" style={{ fontSize: '32px', opacity: 0.8 }}></i>
                  </div>
                  <p style={{ margin: '10px 0', fontSize: '14px', opacity: 0.9 }}>Generate comprehensive patient reports</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      generateReport('Patient Reports');
                    }}
                    disabled={reportLoading}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: reportLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '15px',
                      fontSize: '14px',
                      fontWeight: '500',
                      opacity: reportLoading ? 0.6 : 1
                    }}>
                    <i className={reportLoading ? "fas fa-spinner fa-spin" : "fas fa-download"}></i> {reportLoading ? 'Generating...' : 'Generate Report'}
                  </button>
                </div>

                {/* Appointment Reports Card */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
                  borderRadius: '15px',
                  padding: '30px',
                  color: 'white',
                  boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Appointment Reports</h3>
                    <i className="fas fa-calendar-check" style={{ fontSize: '32px', opacity: 0.8 }}></i>
                  </div>
                  <p style={{ margin: '10px 0', fontSize: '14px', opacity: 0.9 }}>Track appointments and scheduling statistics</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      generateReport('Appointment Reports');
                    }}
                    disabled={reportLoading}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: reportLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '15px',
                      fontSize: '14px',
                      fontWeight: '500',
                      opacity: reportLoading ? 0.6 : 1
                    }}>
                    <i className={reportLoading ? "fas fa-spinner fa-spin" : "fas fa-download"}></i> {reportLoading ? 'Generating...' : 'Generate Report'}
                  </button>
                </div>

                {/* Employee Reports Card */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                  borderRadius: '15px',
                  padding: '30px',
                  color: 'white',
                  boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Employee Reports</h3>
                    <i className="fas fa-users" style={{ fontSize: '32px', opacity: 0.8 }}></i>
                  </div>
                  <p style={{ margin: '10px 0', fontSize: '14px', opacity: 0.9 }}>Employee performance and attendance reports</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      generateReport('Employee Reports');
                    }}
                    disabled={reportLoading}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: reportLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '15px',
                      fontSize: '14px',
                      fontWeight: '500',
                      opacity: reportLoading ? 0.6 : 1
                    }}>
                    <i className={reportLoading ? "fas fa-spinner fa-spin" : "fas fa-download"}></i> {reportLoading ? 'Generating...' : 'Generate Report'}
                  </button>
                </div>

                {/* Payroll Reports Card */}
                <div 
                  style={{ 
                    background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
                    borderRadius: '15px',
                    padding: '30px',
                    color: 'white',
                    boxShadow: '0 10px 30px rgba(239, 68, 68, 0.3)',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Payroll Reports</h3>
                    <i className="fas fa-money-check-alt" style={{ fontSize: '32px', opacity: 0.8 }}></i>
                  </div>
                  <p style={{ margin: '10px 0', fontSize: '14px', opacity: 0.9 }}>Manage and generate monthly payroll reports</p>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowPayrollModal(true);
                    }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '15px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  >
                    <i className="fas fa-file-invoice-dollar"></i> Generate Payroll
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
    </>
  );
};

export default Dashboard;
