# Fix for "Unauthorized. Please login again." Error

## What Was Fixed

1. **Improved Authentication Middleware** - Better error messages for different JWT errors
2. **Updated Dashboard Auth Check** - Now verifies token with API instead of just checking localStorage
3. **Better Error Handling** - More specific error messages

## Common Causes of "Unauthorized" Error

### 1. Token Expired
- **Solution:** Simply login again
- Tokens expire after 7 days (configurable)

### 2. Token Invalid
- **Solution:** Clear localStorage and login again
- This can happen if the JWT_SECRET changed

### 3. User Doesn't Exist
- **Solution:** Run seedDatabase.js to create admin user
```bash
cd DCMS/backend
node scripts/seedDatabase.js
```

### 4. Backend Server Not Running
- **Solution:** Start the backend server
```bash
cd DCMS/backend
npm run dev
```

### 5. Wrong JWT_SECRET
- **Solution:** Make sure `.env` file has correct JWT_SECRET
- Or use the default: `your-secret-key`

## Quick Fix Steps

1. **Clear Browser Storage:**
   - Open browser DevTools (F12)
   - Go to Application/Storage tab
   - Clear LocalStorage
   - Or run in console:
   ```javascript
   localStorage.clear();
   ```

2. **Verify Admin User Exists:**
   ```bash
   cd DCMS/backend
   node scripts/testAuth.js
   ```
   This will test if admin user exists and authentication works.

3. **Login Again:**
   - Go to `login.html`
   - Use: `admin@clinic.com` / `admin123`

4. **Check Backend Logs:**
   - Look for error messages in backend console
   - Check if MongoDB connection is working

## Testing Authentication

Run the test script to verify everything is working:

```bash
cd DCMS/backend
node scripts/testAuth.js
```

This will:
- Check if admin user exists
- Test password verification
- Test token generation
- Test token verification
- Test user lookup

## If Still Having Issues

1. **Check Backend Console:**
   - Look for error messages
   - Verify MongoDB is connected

2. **Check Browser Console:**
   - Open DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Verify Environment Variables:**
   - Check `backend/.env` file exists
   - Verify `JWT_SECRET` is set
   - Verify `MONGODB_URI` is correct

4. **Test API Directly:**
   ```bash
   # Test login
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@medicore.com","password":"admin12"}'
   ```

## Updated Files

1. `backend/middleware/auth.js` - Better error handling
2. `dashboard-admin.html` - Now verifies token with API
3. `scripts/api.js` - Better error messages
4. `scripts/auth.js` - Better error handling

