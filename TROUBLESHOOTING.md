# Troubleshooting Guide

## "Failed to fetch" Error

### Common Causes:

1. **Backend Server Not Running**
   - Solution: Start the backend server
   ```bash
   cd DCMS/backend
   npm run dev
   ```
   - The server should show: `🚀 Server running on port 5000`

2. **Wrong API URL**
   - Check `scripts/api.js` - API_BASE_URL should be `http://localhost:5000/api`
   - If your backend runs on different port, update the URL

3. **CORS Issues**
   - The backend CORS is now configured to allow all origins in development
   - If still having issues, check browser console for CORS errors

4. **MongoDB Not Running**
   - Make sure MongoDB is running
   - Check connection in backend console
   - Should show: `✅ MongoDB connected successfully`

### Quick Fixes:

1. **Check Backend is Running:**
   ```bash
   # Open new terminal
   cd DCMS/backend
   npm run dev
   ```

2. **Check MongoDB Connection:**
   - Local MongoDB: Make sure MongoDB service is running
   - MongoDB Atlas: Check connection string in `.env` file

3. **Test API Connection:**
   - Open browser and go to: `http://localhost:5000/api/health`
   - Should return: `{"status":"OK","message":"DCMS API is running"}`

4. **Check Browser Console:**
   - Open browser DevTools (F12)
   - Check Console tab for detailed error messages
   - Check Network tab to see if requests are being sent

5. **Verify Admin User Exists:**
   ```bash
   cd DCMS/backend
   node scripts/seedDatabase.js
   ```

## Common Errors:

### "Cannot connect to backend server"
- **Cause:** Backend server not running
- **Fix:** Start backend with `npm run dev`

### "Unauthorized" or 401 Error
- **Cause:** Token expired or invalid
- **Fix:** Logout and login again

### "User not found"
- **Cause:** Admin user doesn't exist in database
- **Fix:** Run `node scripts/seedDatabase.js`

### "Network error"
- **Cause:** Backend server not accessible
- **Fix:** 
  - Check backend is running
  - Check firewall settings
  - Verify API URL in `api.js`

## Testing Connection:

1. **Test Backend Health:**
   ```bash
   curl http://localhost:5000/api/health
   ```
   Should return: `{"status":"OK",...}`

2. **Test Login API:**
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@clinic.com","password":"admin123"}'
   ```

3. **Check Browser Network Tab:**
   - Open DevTools → Network tab
   - Try to login
   - Check if request to `/api/auth/login` is being made
   - Check response status and error messages

## Still Having Issues?

1. Check all requirements are installed:
   ```bash
   cd DCMS/backend
   npm install
   ```

2. Verify MongoDB connection:
   - Check `.env` file has correct `MONGODB_URI`
   - Test MongoDB connection manually

3. Check browser console for detailed errors

4. Verify API URL matches your backend port

