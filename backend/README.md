# DCMS Financial Backend

## Overview
Backend API for DCMS Financial Management System with MongoDB database.

## Folder Structure
```
backend/
├── config/          # Database configuration
│   └── db.js       # MongoDB connection
├── controllers/     # Business logic
│   └── financialController.js
├── models/         # Database schemas
│   ├── Income.js
│   └── Expense.js
├── routes/         # API routes
│   └── financial.js
├── .env           # Environment variables
├── server.js      # Express server entry point
└── package.json   # Dependencies
```

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure MongoDB
Make sure MongoDB is installed and running on your system.

**Windows:**
```bash
# Start MongoDB service
net start MongoDB
```

**Or install MongoDB Community Edition from:**
https://www.mongodb.com/try/download/community

### 3. Configure Environment Variables
The `.env` file is already created with default values:
- PORT: 5000
- MONGODB_URI: mongodb://localhost:27017/dcms_financial
- CORS_ORIGIN: http://localhost:3000

### 4. Start the Server

**Development mode with auto-reload:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

## API Endpoints

### Income Routes
- `GET /api/financial/incomes` - Get all income records
- `POST /api/financial/incomes` - Create new income record
- `GET /api/financial/incomes/:id` - Get single income record
- `PUT /api/financial/incomes/:id` - Update income record
- `DELETE /api/financial/incomes/:id` - Delete income record

### Expense Routes
- `GET /api/financial/expenses` - Get all expense records
- `POST /api/financial/expenses` - Create new expense record
- `GET /api/financial/expenses/:id` - Get single expense record
- `PUT /api/financial/expenses/:id` - Update expense record
- `DELETE /api/financial/expenses/:id` - Delete expense record

### Summary Route
- `GET /api/financial/summary` - Get financial summary (totals, counts, net profit)

### Health Check
- `GET /api/health` - Check API status

## Request Examples

### Create Income
```json
POST /api/financial/incomes
{
  "head": "Consultation Fee",
  "name": "Dr. Smith Consultation",
  "invoiceNumber": "INV-001",
  "date": "2025-11-25",
  "amount": 5000,
  "description": "Patient consultation"
}
```

### Create Expense
```json
POST /api/financial/expenses
{
  "head": "Medical Supplies",
  "name": "Surgical Equipment",
  "invoiceNumber": "EXP-001",
  "date": "2025-11-25",
  "amount": 3000,
  "description": "Monthly supplies"
}
```

## Database Models

### Income Schema
- head (String, required)
- name (String, required)
- invoiceNumber (String)
- date (Date, required)
- amount (Number, required, min: 0)
- document (String)
- description (String)
- timestamps (createdAt, updatedAt)

### Expense Schema
- Same structure as Income

## Testing the API

Use tools like Postman, Insomnia, or curl to test the endpoints:

```bash
# Get all incomes
curl http://localhost:5000/api/financial/incomes

# Create income
curl -X POST http://localhost:5000/api/financial/incomes \
  -H "Content-Type: application/json" \
  -d '{"head":"Test","name":"Test Income","date":"2025-11-25","amount":1000}'
```

## Notes
- MongoDB must be running before starting the server
- Default database name: `dcms_financial`
- Server runs on port 5000 by default
- CORS is configured for http://localhost:3000 (frontend)
