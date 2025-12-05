# Frontend-Backend Connection Guide

This document explains how the frontend is connected to the backend API.

## API Configuration

The API base URL is configured in `scripts/api.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

**Important:** Make sure your backend server is running on port 5000 (or update this URL to match your backend port).

## Files Updated

### 1. API Utility (`scripts/api.js`)
- Contains all API request functions
- Handles authentication tokens
- Manages API calls for all features

### 2. Authentication (`scripts/auth.js`)
- ✅ Updated to use `API.login()` instead of localStorage
- ✅ Removed hardcoded credentials check

### 3. Registration (`scripts/register.js`)
- ✅ Updated to use `API.register()` instead of localStorage

### 4. Appointments (`scripts/appointment.js`)
- ✅ Updated to use `API.getDoctors()` to load doctors
- ✅ Updated to use `API.createAppointment()` instead of localStorage

### 5. HTML Files
- ✅ `login.html` - Added `api.js` script
- ✅ `register.html` - Added `api.js` script
- ✅ `appointment.html` - Added `api.js` script

## How It Works

1. **Authentication Flow:**
   - User logs in via `login.html`
   - Frontend calls `API.login(email, password)`
   - Backend returns JWT token
   - Token is stored in localStorage as `authToken`
   - Token is included in all subsequent API requests

2. **API Requests:**
   - All API requests include the JWT token in Authorization header
   - Format: `Authorization: Bearer <token>`
   - If token is invalid/expired, user is redirected to login

3. **Data Storage:**
   - **Backend:** MongoDB database
   - **Frontend:** Only stores auth token in localStorage
   - All other data is fetched from API when needed

## Setup Instructions

### 1. Start Backend Server
```bash
cd DCMS/backend
npm install
npm run dev
```

### 2. Seed Database (Optional)
```bash
cd DCMS/backend
node scripts/seedDatabase.js
```

This creates:
- Default admin user: `admin@clinic.com` / `admin123`
- Default roles
- Default settings

### 3. Update API URL (if needed)
If your backend runs on a different port or URL, update `scripts/api.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url:port/api';
```

### 4. Test Connection
1. Open `login.html` in browser
2. Login with: `admin@clinic.com` / `admin123`
3. Check browser console for any errors

## CORS Configuration

The backend is configured to accept requests from `http://localhost:3000` by default.

To change this, update `backend/.env`:
```env
CORS_ORIGIN=http://localhost:3000
```

Or if serving from file:// protocol, update `backend/server.js`:
```javascript
app.use(cors({
  origin: '*', // Allow all origins (not recommended for production)
  credentials: true
}));
```

## Remaining Work

The dashboard-admin.html file still uses localStorage. To fully connect it:

1. Update all localStorage calls in `dashboard-admin.html` to use API functions
2. Replace:
   - `localStorage.getItem('doctorsAdmin')` → `API.getDoctors()`
   - `localStorage.getItem('appointmentsAdmin')` → `API.getAppointments()`
   - `localStorage.setItem(...)` → `API.create/update/delete(...)`

3. Add `api.js` script to `dashboard-admin.html`:
```html
<script src="scripts/api.js"></script>
```

## Testing

1. **Test Login:**
   - Open `login.html`
   - Use credentials: `admin@clinic.com` / `admin123`
   - Should redirect to dashboard

2. **Test Registration:**
   - Open `register.html`
   - Fill form and submit
   - Should create user in database

3. **Test Appointment:**
   - Open `appointment.html`
   - Fill appointment form
   - Should save to database via API

## Troubleshooting

### Error: "Failed to fetch"
- Backend server is not running
- Wrong API URL in `api.js`
- CORS issues

### Error: "Unauthorized"
- Token expired or invalid
- Need to login again

### Error: "Network Error"
- Backend server not accessible
- Check backend is running on correct port
- Check firewall settings

