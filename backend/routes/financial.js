const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/financialController');

// Income routes
router.get('/incomes', getIncomes);
router.post('/incomes', createIncome);
router.get('/incomes/:id', getIncome);
router.put('/incomes/:id', updateIncome);
router.delete('/incomes/:id', deleteIncome);

// Expense routes
router.get('/expenses', getExpenses);
router.post('/expenses', createExpense);
router.get('/expenses/:id', getExpense);
router.put('/expenses/:id', updateExpense);
router.delete('/expenses/:id', deleteExpense);

// Summary route
router.get('/summary', getFinancialSummary);

module.exports = router;
