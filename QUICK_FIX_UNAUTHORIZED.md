# Quick Fix for "Unauthorized. Please login again." Error

## Immediate Steps to Fix

### Step 1: Clear Browser Storage
Open browser console (F12) and run:
```javascript
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### Step 2: Verify Backend is Running
```bash
cd DCMS/backend
npm run dev
```
Make sure you see: `🚀 Server running on port 5000`

### Step 3: Create Admin User (if not exists)
```bash
cd DCMS/backend
node scripts/seedDatabase.js
```

### Step 4: Login Again
1. Go to `login.html`
2. Use: `admin@clinic.com` / `admin123`
3. Should redirect to dashboard

## What Was Fixed

1. **Fixed `/me` endpoint** - Now uses `req.user` directly from middleware
2. **Improved dashboard auth check** - Waits for API to load, handles errors better
3. **Better error handling** - Only redirects on actual auth failures, not network errors

## Debug Steps

### Check if Token Exists
Open browser console (F12) and run:
```javascript
console.log('Token:', localStorage.getItem('authToken'));
console.log('User:', localStorage.getItem('userEmail'));
```

### Test API Directly
Open browser console and run:
```javascript
// Test if API is loaded
console.log('API:', typeof API);

// Test login
API.login('admin@clinic.com', 'admin123').then(console.log).catch(console.error);

// Test getting current user
API.getCurrentUser().then(console.log).catch(console.error);
```

### Check Backend Logs
Look at your backend console for:
- MongoDB connection errors
- JWT verification errors
- User lookup errors

## Common Issues

### Issue 1: Token Not Being Stored
**Symptom:** Token exists after login but disappears
**Fix:** Check browser console for errors, make sure login is successful

### Issue 2: Backend Not Running
**Symptom:** "Failed to fetch" or "Network error"
**Fix:** Start backend with `npm run dev`

### Issue 3: Admin User Doesn't Exist
**Symptom:** Login fails with "Invalid email or password"
**Fix:** Run `node scripts/seedDatabase.js`

### Issue 4: Wrong JWT_SECRET
**Symptom:** Token verification fails
**Fix:** Check `backend/.env` has correct `JWT_SECRET` or use default

### Issue 5: MongoDB Not Connected
**Symptom:** Backend errors about MongoDB
**Fix:** Check MongoDB is running and `.env` has correct `MONGODB_URI`

## Testing

Run this test script:
```bash
cd DCMS/backend
node scripts/testAuth.js
```

This will verify:
- Admin user exists
- Password is correct
- Token generation works
- Token verification works

## Still Having Issues?

1. **Check browser console** (F12) for detailed errors
2. **Check backend console** for server errors
3. **Verify MongoDB connection** - backend should show: `✅ MongoDB connected successfully`
4. **Test API health** - Go to: `http://localhost:5000/api/health`
5. **Clear everything and start fresh**:
   - Clear browser storage
   - Restart backend
   - Run seedDatabase.js
   - Login again

