const Invoice = require('../models/Invoice');

// Get all invoices
const getInvoices = async (req, res) => {
  try {
    console.log('📥 Fetching all invoices...');
    
    const { paymentStatus, startDate, endDate, search } = req.query;
    
    // Build query
    let query = {};
    
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }
    
    if (startDate || endDate) {
      query.visitDate = {};
      if (startDate) query.visitDate.$gte = new Date(startDate);
      if (endDate) query.visitDate.$lte = new Date(endDate);
    }
    
    if (search) {
      query.$or = [
        { patientName: { $regex: search, $options: 'i' } },
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { patientEmail: { $regex: search, $options: 'i' } },
        { doctorName: { $regex: search, $options: 'i' } },
      ];
    }
    
    const invoices = await Invoice.find(query).sort({ createdAt: -1 });
    
    console.log('✅ Invoices fetched successfully:', invoices.length);
    
    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices,
    });
  } catch (error) {
    console.error('❌ Error fetching invoices:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch invoices', 
      error: error.message 
    });
  }
};

// Create new invoice
exports.createInvoice = async (req, res) => {
  try {
    console.log('📥 Creating new invoice...');
    console.log('Request body:', req.body);

    const { 
      patientName, 
      patientEmail, 
      patientPhone, 
      visitDate, 
      visitTime,
      doctorName,
      diseases,
      purposeOfVisit,
      services,
      subtotal,
      totalAmount
    } = req.body;

    // Validate required fields
    if (!patientName || !patientEmail || !patientPhone) {
      console.log('❌ Missing required patient fields');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: patientName, patientEmail, patientPhone' 
      });
    }

    if (!visitDate || !visitTime || !doctorName) {
      console.log('❌ Missing required visit fields');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: visitDate, visitTime, doctorName' 
      });
    }

    if (!diseases || !purposeOfVisit) {
      console.log('❌ Missing required medical fields');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: diseases, purposeOfVisit' 
      });
    }

    if (!services || services.length === 0) {
      console.log('❌ No services provided');
      return res.status(400).json({ 
        success: false,
        message: 'At least one service is required' 
      });
    }

    if (!subtotal || !totalAmount) {
      console.log('❌ Missing required billing fields');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: subtotal, totalAmount' 
      });
    }

    // Generate invoice number
    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    // Calculate amounts
    const subtotalAmount = parseFloat(subtotal);
    const discountAmount = parseFloat(req.body.discount) || 0;
    const taxAmount = parseFloat(req.body.tax) || 0;
    const finalTotalAmount = parseFloat(totalAmount);

    const invoice = await Invoice.create({
      invoiceNumber,
      patientName,
      patientEmail,
      patientPhone,
      doctorName,
      visitDate,
      visitTime,
      diseases,
      purposeOfVisit,
      services,
      subtotal: subtotalAmount,
      discount: discountAmount,
      tax: taxAmount,
      totalAmount: finalTotalAmount,
      paymentStatus: req.body.paymentStatus || 'Pending',
      paymentMethod: req.body.paymentMethod || 'Cash',
      pendingAmount: parseFloat(req.body.pendingAmount) || 0,
      notes: req.body.notes || '',
    });

    console.log('✅ Invoice created successfully:', invoice._id, invoice.invoiceNumber);
    
    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: invoice,
    });
  } catch (error) {
    console.error('❌ Error creating invoice:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to create invoice', 
      error: error.message 
    });
  }
};

// Get single invoice
const getInvoice = async (req, res) => {
  try {
    console.log('📥 Fetching invoice:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or invoiceNumber
    let invoice;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      invoice = await Invoice.findById(req.params.id);
    } else {
      invoice = await Invoice.findOne({ invoiceNumber: req.params.id });
    }

    if (!invoice) {
      console.log('❌ Invoice not found');
      return res.status(404).json({ 
        success: false,
        message: 'Invoice not found' 
      });
    }

    console.log('✅ Invoice found:', invoice.invoiceNumber);
    
    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error('❌ Error fetching invoice:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch invoice', 
      error: error.message 
    });
  }
};

// Update invoice
const updateInvoice = async (req, res) => {
  try {
    console.log('📥 Updating invoice:', req.params.id);
    console.log('Update data:', req.body);
    
    // Check if it's a MongoDB ObjectId or invoiceNumber
    let invoice;
    let updateQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      invoice = await Invoice.findById(req.params.id);
      updateQuery = { _id: req.params.id };
    } else {
      invoice = await Invoice.findOne({ invoiceNumber: req.params.id });
      updateQuery = { invoiceNumber: req.params.id };
    }

    if (!invoice) {
      console.log('❌ Invoice not found');
      return res.status(404).json({ 
        success: false,
        message: 'Invoice not found' 
      });
    }

    // Calculate total amount if billing fields are provided
    let totalAmount = invoice.totalAmount;
    if (req.body.subtotal || req.body.discount || req.body.tax) {
      const subtotal = parseFloat(req.body.subtotal) || invoice.subtotal;
      const discount = parseFloat(req.body.discount) || invoice.discount || 0;
      const tax = parseFloat(req.body.tax) || invoice.tax || 0;
      totalAmount = subtotal - discount + tax;
    }

    // Prepare update data
    const updateData = {
      ...req.body,
      totalAmount
    };

    // Update fields
    const updatedInvoice = await Invoice.findOneAndUpdate(
      updateQuery,
      updateData,
      { new: true, runValidators: true }
    );

    console.log('✅ Invoice updated successfully:', updatedInvoice.invoiceNumber);
    
    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice,
    });
  } catch (error) {
    console.error('❌ Error updating invoice:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update invoice', 
      error: error.message 
    });
  }
};

// Delete invoice
const deleteInvoice = async (req, res) => {
  try {
    console.log('📥 Deleting invoice:', req.params.id);
    
    // Check if it's a MongoDB ObjectId or invoiceNumber
    let invoice;
    let deleteQuery;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      invoice = await Invoice.findById(req.params.id);
      deleteQuery = { _id: req.params.id };
    } else {
      invoice = await Invoice.findOne({ invoiceNumber: req.params.id });
      deleteQuery = { invoiceNumber: req.params.id };
    }

    if (!invoice) {
      console.log('❌ Invoice not found');
      return res.status(404).json({ 
        success: false,
        message: 'Invoice not found' 
      });
    }

    await Invoice.findOneAndDelete(deleteQuery);

    console.log('✅ Invoice deleted successfully');
    
    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
    });
  } catch (error) {
    console.error('❌ Error deleting invoice:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete invoice', 
      error: error.message 
    });
  }
};

// Get invoice statistics
const getInvoiceStats = async (req, res) => {
  try {
    console.log('📥 Fetching invoice statistics...');

    const totalInvoices = await Invoice.countDocuments();
    
    // Payment status distribution
    const paymentStatusStats = await Invoice.aggregate([
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
        },
      },
    ]);

    // Monthly revenue
    const monthlyRevenue = await Invoice.aggregate([
      {
        $match: { paymentStatus: 'Paid' },
      },
      {
        $group: {
          _id: {
            year: { $year: '$visitDate' },
            month: { $month: '$visitDate' },
          },
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    // Total revenue
    const revenueStats = await Invoice.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          paidRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$totalAmount', 0],
            },
          },
          pendingRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'Pending'] }, '$totalAmount', 0],
            },
          },
        },
      },
    ]);

    console.log('✅ Invoice statistics fetched successfully');

    res.status(200).json({
      success: true,
      data: {
        totalInvoices,
        paymentStatusStats,
        monthlyRevenue,
        revenueStats: revenueStats[0] || {
          totalRevenue: 0,
          paidRevenue: 0,
          pendingRevenue: 0,
        },
      },
    });
  } catch (error) {
    console.error('❌ Error fetching invoice statistics:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch invoice statistics', 
      error: error.message 
    });
  }
};

module.exports = {
  getInvoices,
  createInvoice: exports.createInvoice,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
};
