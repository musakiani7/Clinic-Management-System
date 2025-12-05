const Income = require('../models/Income');
const Expense = require('../models/Expense');

// @desc    Get all income records
// @route   GET /api/financial/incomes
// @access  Public
const getIncomes = async (req, res) => {
  try {
    const incomes = await Income.find().sort({ date: -1 });
    res.status(200).json(incomes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch income records', error: error.message });
  }
};

// @desc    Create new income record
// @route   POST /api/financial/incomes
// @access  Public
const createIncome = async (req, res) => {
  try {
    console.log('📥 Received income creation request:', req.body);
    
    const { head, name, invoiceNumber, date, amount, document, description } = req.body;

    // Validate required fields
    if (!head || !name || !date || !amount) {
      console.log('❌ Validation failed: Missing required fields');
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const income = await Income.create({
      head,
      name,
      invoiceNumber,
      date,
      amount,
      document,
      description,
    });

    console.log('✅ Income created successfully:', income._id);
    
    res.status(201).json({
      message: 'Income record created successfully',
      data: income,
    });
  } catch (error) {
    console.error('❌ Error creating income:', error);
    res.status(500).json({ message: 'Failed to create income record', error: error.message });
  }
};

// @desc    Get single income record
// @route   GET /api/financial/incomes/:id
// @access  Public
const getIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);

    if (!income) {
      return res.status(404).json({ message: 'Income record not found' });
    }

    res.status(200).json(income);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch income record', error: error.message });
  }
};

// @desc    Update income record
// @route   PUT /api/financial/incomes/:id
// @access  Public
const updateIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);

    if (!income) {
      return res.status(404).json({ message: 'Income record not found' });
    }

    const updatedIncome = await Income.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Income record updated successfully',
      data: updatedIncome,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update income record', error: error.message });
  }
};

// @desc    Delete income record
// @route   DELETE /api/financial/incomes/:id
// @access  Public
const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findById(req.params.id);

    if (!income) {
      return res.status(404).json({ message: 'Income record not found' });
    }

    await Income.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Income record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete income record', error: error.message });
  }
};

// @desc    Get all expense records
// @route   GET /api/financial/expenses
// @access  Public
const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch expense records', error: error.message });
  }
};

// @desc    Create new expense record
// @route   POST /api/financial/expenses
// @access  Public
const createExpense = async (req, res) => {
  try {
    const { head, name, invoiceNumber, date, amount, document, description } = req.body;

    // Validate required fields
    if (!head || !name || !date || !amount) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const expense = await Expense.create({
      head,
      name,
      invoiceNumber,
      date,
      amount,
      document,
      description,
    });

    res.status(201).json({
      message: 'Expense record created successfully',
      data: expense,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create expense record', error: error.message });
  }
};

// @desc    Get single expense record
// @route   GET /api/financial/expenses/:id
// @access  Public
const getExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    res.status(200).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch expense record', error: error.message });
  }
};

// @desc    Update expense record
// @route   PUT /api/financial/expenses/:id
// @access  Public
const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Expense record updated successfully',
      data: updatedExpense,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update expense record', error: error.message });
  }
};

// @desc    Delete expense record
// @route   DELETE /api/financial/expenses/:id
// @access  Public
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    await Expense.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Expense record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete expense record', error: error.message });
  }
};

// @desc    Get financial summary
// @route   GET /api/financial/summary
// @access  Public
const getFinancialSummary = async (req, res) => {
  try {
    const totalIncome = await Income.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalExpense = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const incomeCount = await Income.countDocuments();
    const expenseCount = await Expense.countDocuments();

    const summary = {
      totalIncome: totalIncome[0]?.total || 0,
      totalExpense: totalExpense[0]?.total || 0,
      netProfit: (totalIncome[0]?.total || 0) - (totalExpense[0]?.total || 0),
      incomeRecordsCount: incomeCount,
      expenseRecordsCount: expenseCount,
    };

    res.status(200).json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch financial summary', error: error.message });
  }
};

module.exports = {
  getIncomes,
  createIncome,
  getIncome,
  updateIncome,
  deleteIncome,
  getExpenses,
  createExpense,
  getExpense,
  updateExpense,
  deleteExpense,
  getFinancialSummary,
};
