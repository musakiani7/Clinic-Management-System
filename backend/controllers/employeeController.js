const Employee = require('../models/Employee');

// Get all employees
const getEmployees = async (req, res) => {
  try {
    console.log('📥 Fetching all employees');
    
    const { department, status, search } = req.query;
    
    // Build filter query
    let filter = {};
    if (department) filter.department = department;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const employees = await Employee.find(filter).sort({ createdAt: -1 });
    
    console.log(`✅ Found ${employees.length} employees`);
    
    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    console.error('❌ Error fetching employees:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch employees', 
      error: error.message 
    });
  }
};

// Create new employee
const createEmployee = async (req, res) => {
  try {
    console.log('📥 Received employee creation request:', req.body);
    
    const { name, department, designation, salary, joiningDate, phone, email, address } = req.body;

    // Validate required fields
    if (!name || !department || !designation || !salary || !joiningDate) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields (name, department, designation, salary, joiningDate)' 
      });
    }

    // Generate employee ID
    const count = await Employee.countDocuments();
    const employeeId = `EMP${String(count + 1).padStart(4, '0')}`;

    const employee = await Employee.create({
      employeeId,
      name,
      department,
      designation,
      salary,
      joiningDate,
      phone,
      email,
      address,
    });

    console.log('✅ Employee created successfully:', employee._id);
    
    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee,
    });
  } catch (error) {
    console.error('❌ Error creating employee:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create employee', 
      error: error.message 
    });
  }
};

// Get single employee
const getEmployee = async (req, res) => {
  try {
    console.log('📥 Fetching employee:', req.params.id);
    
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      console.log('❌ Employee not found');
      return res.status(404).json({ 
        success: false,
        message: 'Employee not found' 
      });
    }

    console.log('✅ Employee found:', employee._id);
    
    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error('❌ Error fetching employee:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch employee', 
      error: error.message 
    });
  }
};

// Update employee
const updateEmployee = async (req, res) => {
  try {
    console.log('📥 Updating employee:', req.params.id);
    console.log('Update data:', req.body);
    
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      console.log('❌ Employee not found');
      return res.status(404).json({ 
        success: false,
        message: 'Employee not found' 
      });
    }

    // Update fields
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    console.log('✅ Employee updated successfully:', updatedEmployee._id);
    
    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: updatedEmployee,
    });
  } catch (error) {
    console.error('❌ Error updating employee:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update employee', 
      error: error.message 
    });
  }
};

// Delete employee
const deleteEmployee = async (req, res) => {
  try {
    console.log('📥 Deleting employee:', req.params.id);
    
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      console.log('❌ Employee not found');
      return res.status(404).json({ 
        success: false,
        message: 'Employee not found' 
      });
    }

    await Employee.findByIdAndDelete(req.params.id);

    console.log('✅ Employee deleted successfully');
    
    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting employee:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete employee', 
      error: error.message 
    });
  }
};

// Get employee statistics
const getEmployeeStats = async (req, res) => {
  try {
    console.log('📥 Fetching employee statistics');
    
    const totalEmployees = await Employee.countDocuments({ status: 'Active' });
    
    const departmentStats = await Employee.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          avgSalary: { $avg: '$salary' },
          totalSalary: { $sum: '$salary' }
        }
      }
    ]);

    const totalSalaryExpense = await Employee.aggregate([
      { $match: { status: 'Active' } },
      {
        $group: {
          _id: null,
          total: { $sum: '$salary' }
        }
      }
    ]);

    console.log('✅ Statistics calculated successfully');
    
    res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        departmentStats,
        totalSalaryExpense: totalSalaryExpense[0]?.total || 0,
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
  getEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
};
