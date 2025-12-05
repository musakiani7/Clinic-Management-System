const express = require('express');
const router = express.Router();
const {
  getInvoices,
  createInvoice,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
} = require('../controllers/invoiceController');

// GET all invoices
router.get('/', getInvoices);

// POST create new invoice
router.post('/', createInvoice);

// GET invoice statistics
router.get('/stats', getInvoiceStats);

// GET single invoice
router.get('/:id', getInvoice);

// PUT update invoice
router.put('/:id', updateInvoice);

// DELETE invoice
router.delete('/:id', deleteInvoice);

module.exports = router;
