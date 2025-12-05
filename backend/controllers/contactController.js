const ContactMessage = require('../models/ContactMessage');

// Create new contact message
const createContactMessage = async (req, res) => {
  try {
    console.log('📥 POST /api/contact - New contact message');
    console.log('📋 Request body:', JSON.stringify(req.body, null, 2));

    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        message: 'Name, email, and message are required',
      });
    }

    const contactMessage = new ContactMessage({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() || '',
      subject: subject?.trim() || '',
      message: message.trim(),
    });

    await contactMessage.save();

    console.log('✅ Contact message saved with id:', contactMessage._id.toString());

    return res.status(201).json({
      message: 'Message received successfully',
    });
  } catch (error) {
    console.error('❌ Error creating contact message:', error);

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }

    return res.status(500).json({
      message: 'Error saving contact message',
      error: error.message,
    });
  }
};

module.exports = {
  createContactMessage,
};


