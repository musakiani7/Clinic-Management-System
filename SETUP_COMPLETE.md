# DCMS - Complete Setup Guide

## Project Structure
```
DCMS/
├── frontend/          # React application
└── backend/           # Node.js + MongoDB API
```

## Backend Setup

### Step 1: Install MongoDB
Download and install MongoDB Community Edition:
https://www.mongodb.com/try/download/community

**For Windows:**
1. Download the installer
2. Run the installer
3. MongoDB will install as a Windows Service (auto-start)

**Verify MongoDB is running:**
```powershell
# Check if MongoDB service is running
Get-Service MongoDB
```

If not running, start it:
```powershell
net start MongoDB
```

### Step 2: Install Backend Dependencies
```powershell
cd backend
npm install
```

This will install:
- express - Web framework
- mongoose - MongoDB ODM
- dotenv - Environment variables
- cors - Cross-origin resource sharing
- nodemon - Auto-reload during development

### Step 3: Start Backend Server
```powershell
# Development mode (auto-reload on changes)
npm run dev

# Or production mode
npm start
```

You should see:
```
✅ MongoDB Connected: localhost
📊 Database: dcms_financial
🚀 Server running on port 5000
🌐 Environment: development
📍 API URL: http://localhost:5000/api
```

### Step 4: Test Backend API
Open browser or use curl:
```
http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "success",
  "message": "Financial API is running",
  "timestamp": "2025-11-25T..."
}
```

## Frontend Setup

### Step 1: Install Frontend Dependencies
```powershell
cd frontend
npm install
```

### Step 2: Start Frontend Development Server
```powershell
npm run dev
```

Frontend will run on: http://localhost:3000

## Running Both Servers

### Option 1: Two Terminal Windows
**Terminal 1 (Backend):**
```powershell
cd E:\DCMS\backend
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
cd E:\DCMS\frontend
npm run dev
```

### Option 2: Single PowerShell Command
```powershell
# Start both servers
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd E:\DCMS\backend; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd E:\DCMS\frontend; npm run dev"
```

## Using the Application

1. **Open Frontend**: http://localhost:3000
2. **Login**: Use the login page (default admin credentials if configured)
3. **Navigate to Dashboard**: Click Dashboard in navigation
4. **Go to Financial Section**: Click "Financial" in sidebar
5. **Add Income/Expense**: Use the buttons to add records
6. **View Data**: Toggle between Income and Expenses tabs
7. **Export Data**: Use PDF/CSV/Excel buttons

## API Endpoints

### Income
- GET /api/financial/incomes - Get all income records
- POST /api/financial/incomes - Create income record
- DELETE /api/financial/incomes/:id - Delete income record

### Expense
- GET /api/financial/expenses - Get all expense records
- POST /api/financial/expenses - Create expense record
- DELETE /api/financial/expenses/:id - Delete expense record

### Summary
- GET /api/financial/summary - Get financial totals

## Database

**Database Name**: dcms_financial
**Collections**:
- incomes - Income records
- expenses - Expense records

**View MongoDB Data**:
1. Install MongoDB Compass (GUI tool): https://www.mongodb.com/products/compass
2. Connect to: mongodb://localhost:27017
3. Select database: dcms_financial

## Troubleshooting

### Backend Won't Start
**Error: "MongoServerError: connect ECONNREFUSED"**
Solution: Start MongoDB service
```powershell
net start MongoDB
```

### Frontend Can't Connect to Backend
**Error: "Network Error" or "Failed to fetch"**
1. Check backend is running on port 5000
2. Check CORS settings in backend/.env
3. Verify API_BASE_URL in frontend/src/services/api.js

### Port Already in Use
**Error: "EADDRINUSE: address already in use"**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

## Environment Variables

**Backend (.env)**:
- PORT=5000
- MONGODB_URI=mongodb://localhost:27017/dcms_financial
- CORS_ORIGIN=http://localhost:3000

**Frontend (vite.config.js)**:
- Server port: 3000
- API proxy: /api → http://localhost:5000

## Next Steps

1. ✅ MongoDB installed and running
2. ✅ Backend dependencies installed
3. ✅ Backend server started (port 5000)
4. ✅ Frontend dependencies installed
5. ✅ Frontend server started (port 3000)
6. ✅ Test the financial module

Your DCMS Financial Management System is now fully operational!
