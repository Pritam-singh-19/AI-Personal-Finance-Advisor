# 🔧 Troubleshooting Guide

Common issues and their solutions for the AI Personal Finance Advisor application.

## 🚨 Common Issues & Solutions

### 1. Backend Won't Start

#### Issue: "MongoDB Connection Error"
**Symptoms:**
```
MongoDB Connection Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

**A. If using MongoDB Atlas (Cloud):**
1. Check your `.env` file has correct MongoDB URI
2. Verify IP whitelist in MongoDB Atlas:
   - Go to MongoDB Atlas Dashboard
   - Network Access → Add IP Address
   - Allow access from anywhere (0.0.0.0/0) for development
3. Check username/password in connection string
4. Ensure database name is correct

**B. If using local MongoDB:**
1. Start MongoDB service:
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

2. Verify MongoDB is running:
```bash
mongo --version
```

---

#### Issue: "Port 5000 already in use"
**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**

**Option 1: Kill the process using port 5000**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

**Option 2: Change the port**
1. Edit `backend/.env`
2. Change `PORT=5000` to `PORT=5001`
3. Update frontend `.env`: `REACT_APP_API_URL=http://localhost:5001/api`

---

#### Issue: "Cannot find module"
**Symptoms:**
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
cd backend
npm install
```

If still not working, delete node_modules and reinstall:
```bash
rm -rf node_modules
npm install
```

---

### 2. Frontend Won't Start

#### Issue: "Port 3000 already in use"
**Symptoms:**
```
Something is already running on port 3000
```

**Solutions:**

**Option 1: Use different port**
- Press `Y` when prompted to use another port

**Option 2: Kill the process**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

---

#### Issue: "npm ERR! or yarn error"
**Solution:**
```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
```

---

#### Issue: "Module not found: Can't resolve 'react-router-dom'"
**Solution:**
```bash
cd frontend
yarn add react-router-dom axios recharts react-icons
```

---

### 3. Login/Authentication Issues

#### Issue: "Invalid credentials" even with correct password
**Possible Causes:**
1. User doesn't exist in database
2. Password was changed
3. Database was reset

**Solutions:**
1. Register a new account
2. Check MongoDB to verify user exists:
```bash
mongo
use finance-advisor
db.users.find()
```

---

#### Issue: Token expired or invalid
**Symptoms:**
- Redirected to login repeatedly
- "Token is not valid" errors

**Solution:**
1. Clear localStorage:
```javascript
// In browser console
localStorage.clear()
```
2. Login again

---

#### Issue: Cannot stay logged in
**Possible Cause:** Browser blocking cookies or localStorage

**Solution:**
1. Check browser settings allow localStorage
2. Try different browser
3. Disable browser extensions that block storage

---

### 4. Transaction Issues

#### Issue: CSV upload fails
**Symptoms:**
- "No file uploaded" error
- "Error parsing CSV file"

**Solutions:**

**Check CSV format:**
```csv
date,description,amount
2024-12-01,Store,25.50
2024-12-02,Restaurant,40.00
```

**Common mistakes:**
- Wrong column names (must be: date, description, amount)
- Extra spaces in headers
- Invalid date format (use YYYY-MM-DD)
- Letters in amount column

**Fix:**
1. Download sample CSV from app
2. Follow exact format
3. Save as CSV (not Excel format)

---

#### Issue: Transactions not categorizing correctly
**Solutions:**
1. Edit transaction manually to set correct category
2. Add more descriptive keywords
3. Check auto-categorization keywords in `backend/routes/transactions.js`

---

#### Issue: Transactions not showing after upload
**Check:**
1. Look at browser console for errors (F12)
2. Check backend terminal for error messages
3. Verify file was uploaded successfully
4. Try refreshing the page

---

### 5. Budget Issues

#### Issue: Budget not updating
**Solutions:**
1. Refresh the page
2. Check if you clicked "Save" after editing
3. Check browser console for errors
4. Verify backend is running

---

#### Issue: Budget alerts not showing
**Possible Causes:**
- No transactions this month
- Budget set to 0
- Spending still under 80%

**Solution:**
Add more transactions or adjust budget to see alerts in action.

---

### 6. AI Analysis Issues

#### Issue: "Failed to generate AI analysis"
**Possible Causes:**
1. Invalid Gemini API key
2. API quota exceeded
3. No transactions to analyze
4. Network connectivity

**Solutions:**

**Verify API Key:**
1. Check `backend/.env` has valid `GEMINI_API_KEY`
2. Test API key at https://makersuite.google.com/

**Check Quota:**
- Free tier has 60 requests/minute limit
- Wait a minute and try again

**Ensure Data Exists:**
- Need at least 1 transaction
- Better with 5+ transactions for meaningful analysis

---

#### Issue: AI chat not responding
**Solutions:**
1. Check backend console for errors
2. Verify GEMINI_API_KEY is set
3. Check internet connection
4. Try a simpler question first

---

#### Issue: AI responses are generic
**Possible Cause:** Not enough transaction data

**Solution:**
Add more transactions to give AI more context for personalized advice.

---

### 7. Dashboard Issues

#### Issue: Charts not displaying
**Possible Causes:**
1. No transaction data
2. Recharts not loaded
3. Browser compatibility

**Solutions:**
1. Add some transactions first
2. Check browser console for errors
3. Try different browser (Chrome recommended)
4. Clear cache and reload

---

#### Issue: Dashboard shows 0 for everything
**Solutions:**
1. Add transactions
2. Set budgets
3. Refresh the page
4. Check if backend is connected

---

### 8. Responsive Design Issues

#### Issue: Mobile menu not working
**Solutions:**
1. Clear browser cache
2. Check browser console for JavaScript errors
3. Try different mobile browser

---

#### Issue: Layout broken on mobile
**Solutions:**
1. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. Clear cache
3. Update browser

---

### 9. Performance Issues

#### Issue: App is slow
**Possible Causes:**
1. Too many transactions (100+)
2. Slow internet connection
3. Backend server issues

**Solutions:**
1. Implement pagination (future enhancement)
2. Check network tab in DevTools
3. Restart backend server
4. Check MongoDB performance

---

#### Issue: Charts taking long to load
**Solutions:**
1. Reduce transaction count with filters
2. Clear browser cache
3. Check if backend is responding slowly

---

### 10. Database Issues

#### Issue: Data not persisting
**Possible Causes:**
1. MongoDB not running
2. Connection string incorrect
3. Database permissions

**Solutions:**
1. Verify MongoDB is running
2. Check connection string in `.env`
3. Test MongoDB connection:
```bash
mongo "your_connection_string"
```

---

#### Issue: Duplicate transactions
**Possible Cause:** Uploading same CSV multiple times

**Solution:**
1. Delete duplicates manually
2. Be careful not to upload same file twice
3. Future: Implement duplicate detection

---

### 11. Security Issues

#### Issue: JWT secret not set
**Symptoms:**
```
JWT_SECRET is not defined
```

**Solution:**
Add to `backend/.env`:
```
JWT_SECRET=your_long_random_secret_key_here
```

Generate secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### 12. CORS Issues

#### Issue: "CORS policy blocked"
**Symptoms:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solutions:**
1. Ensure backend CORS is configured:
```javascript
app.use(cors());
```

2. Check frontend API URL in `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

3. Restart both servers

---

## 🔍 Debug Mode

### Enable detailed logging:

**Backend:**
```javascript
// In server.js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

**Frontend:**
```javascript
// In api.js
api.interceptors.response.use(
  response => {
    console.log('API Response:', response);
    return response;
  },
  error => {
    console.error('API Error:', error.response);
    return Promise.reject(error);
  }
);
```

---

## 🛠️ General Debugging Steps

### Step 1: Check the basics
- [ ] Backend server running?
- [ ] Frontend server running?
- [ ] MongoDB connected?
- [ ] .env files configured?
- [ ] Internet connection working?

### Step 2: Check browser console
1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors (red text)
4. Read error messages carefully

### Step 3: Check backend logs
1. Look at terminal where backend is running
2. Check for error messages
3. Verify API requests are reaching backend

### Step 4: Check Network tab
1. Open DevTools → Network tab
2. Perform action that's failing
3. Check HTTP status codes:
   - 200: Success
   - 400: Bad request
   - 401: Unauthorized
   - 404: Not found
   - 500: Server error

### Step 5: Verify data
1. Check MongoDB for data
2. Verify localStorage has token
3. Check if API responses have expected data

---

## 📞 Still Having Issues?

### Create a bug report with:
1. **Error message** (exact text or screenshot)
2. **Steps to reproduce** (what you did before error)
3. **Expected behavior** (what should happen)
4. **Actual behavior** (what actually happened)
5. **Environment**:
   - OS (Windows/Mac/Linux)
   - Node.js version: `node --version`
   - Browser and version
   - Backend running? Yes/No
   - MongoDB connection? Yes/No

### Check logs:
- Backend terminal output
- Browser console (F12)
- Network requests (DevTools → Network)

---

## ✅ Prevention Tips

1. **Always use correct CSV format**
2. **Don't upload same file twice**
3. **Keep backups of .env files**
4. **Update dependencies regularly**
5. **Clear cache when updating**
6. **Test in incognito mode**
7. **Keep MongoDB Atlas IP whitelist updated**
8. **Monitor API quota usage**
9. **Restart servers when changing .env**
10. **Check for typos in configuration**

---

## 🔄 Complete Reset Procedure

If everything is broken and you need to start fresh:

### 1. Stop all servers
```bash
# Kill all node processes
# Windows: Task Manager → End Node.js
# Mac/Linux: killall node
```

### 2. Clean backend
```bash
cd backend
rm -rf node_modules
npm install
```

### 3. Clean frontend
```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
```

### 4. Clear browser data
- Clear localStorage
- Clear cookies
- Clear cache
- Close and reopen browser

### 5. Restart MongoDB
- Stop and start MongoDB service
- Or restart MongoDB Atlas connection

### 6. Verify .env files
- Check both backend/.env and frontend/.env
- Ensure all required variables are set

### 7. Start fresh
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
yarn start
```

---

**Remember**: Most issues are simple configuration problems. Read error messages carefully! 🎯
