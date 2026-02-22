# 🔍 Frontend Debug Guide - Login Issues

## Problem: Logs Disappear After Login

The logs you see in the browser console disappear when the page reloads because the console clears. I've now added a **persistent logging system** that saves all logs to browser storage so they won't disappear!

---

## ✅ Solution: Use the Debug Panel

### Quick Start:

1. **In your `frontend` folder**, open the file:
   ```
   debug-logs.html
   ```
   
2. **Open it in your browser** - Double-click it or drag it to your browser
   - It will open a persistent debug panel

3. **Keep this window open** while testing login

4. **Go to login page** (localhost:3000) in a different tab/window

5. **Try to login** with:
   - Email: `admin@royalbuilder.com`
   - Password: `admin123`

6. **Logs will automatically appear** in the debug panel and stay there even if the app reloads!

---

## 📋 What You'll See in the Debug Panel:

**Frontend Logs (from browser):**
```
[Time] 🔘 [Login Page] Submit button clicked
[Time] 🔐 [Frontend] Login attempt started for: admin@royalbuilder.com
[Time] 📤 [Frontend] Sending login request to backend...
[Time] ✅ [Frontend] Login response received
[Time] 💾 [Frontend] Token saved to localStorage
[Time] 📊 [Redux State] Auth state updated
[Time] 👀 [Login Page] Auth state changed
[Time] ✅ [Login Page] Authenticated successfully, should navigate to /
```

---

## 🎯 Advanced Methods to View Logs:

### Method 1: Debug Panel (EASIEST ✨)
- Open `debug-logs.html` from frontend folder
- Logs auto-update every 2 seconds
- Can export to text file
- Best for tracking login flow

### Method 2: Browser Console
1. Press `F12` to open DevTools
2. Go to Console tab
3. Logs will appear as they're generated (but will disappear on page reload)

### Method 3: Using JavaScript Commands
Open browser console (F12) and run:

```javascript
// View all saved logs
window.persistentLogger.displayAllLogs()

// Clear all logs
window.persistentLogger.clearLogs()

// Get logs as array
window.persistentLogger.getLogs()
```

### Method 4: Keyboard Shortcut
While on the app page, press: **`Ctrl + Shift + L`**
This will display all logs in the console that won't disappear on reload.

---

## Backend Logs

While the frontend logs persist, **backend logs don't disappear** - they're printed to the terminal window where you started uvicorn. 

**Check terminal for messages like:**
```
🔐 [Backend] LOGIN REQUEST RECEIVED
📧 Username/Email: admin@royalbuilder.com
✅ [Backend] User found in database
🔑 [Backend] Verifying password... Password valid: True
🎫 [Backend] Creating access token...
```

---

## 🐛 Debugging Steps:

1. **Open Debug Panel** (debug-logs.html)
2. **Open Backend Terminal** (where uvicorn is running)
3. **Try to Login**
4. **Check BOTH:**
   - Frontend logs in Debug Panel
   - Backend logs in Terminal
5. **Share what you see with me!**

---

## 📸 What to Look For:

### ✅ Successful Login Flow:
```
🔐 [Frontend] Login attempt started for: admin@royalbuilder.com
✅ [Frontend] Login response received
💾 [Frontend] Token saved to localStorage
✅ [Frontend] Login unwrapped successfully
📊 [Redux State] Auth state updated: isAuthenticated = true
✅ [ProtectedRoute] User authenticated - rendering protected component
🚀 Dashboard loads successfully
```

### ❌ Failed Login Flow:
```
❌ [Frontend] Login error: {status: 401, message: "Invalid credentials"}
// Or
❌ [Frontend] Login error: {status: 500, message: "Login failed: ..."}
// Or
❌ [Frontend] CORS error...
```

### 🔄 Page Reloads Unexpectedly:
```
✅ Navigation to dashboard successful
🔒 [ProtectedRoute] Checking authentication status...
❌ [ProtectedRoute] User not authenticated - redirecting to /login
```
(This means auth state is being lost on page reload)

---

## Common Issues & Fixes:

| Issue | Solution |
|-------|----------|
| Logs not appearing in debug panel | Refresh debug-logs.html page |
| Token appears but still shows login page | Check if `localStorage` is being preserved |
| Page redirects to login after navigation | Check if Redux state persistence is working |
| Backend receives request but returns 500 | Check backend terminal for database errors |
| Backend receives request but returns 401 | Check password verification - password mismatch or user not found |

---

## 🚀 Restart Everything Fresh:

If you want to start completely fresh:

**Backend:**
1. Stop uvicorn (CTRL+C)
2. Delete database: `DROP DATABASE royal_builder;`
3. Recreate and reinitialize:
   ```powershell
   python create_db.py
   python init_db.py
   ```
4. Restart uvicorn: `python -m uvicorn app.main:app --reload`

**Frontend:**
1. Clear browser cache/storage
2. Close debug panel and reopen it
3. Hard refresh browser (Ctrl+Shift+R)
4. Try login again with error logging

---

## Need Help?

Once you have the debug panel open and you see the logs, **send me:**
1. Screenshot of Debug Panel showing all logs
2. Screenshot of Backend Terminal output
3. Description of what happens (page reloads? what error?)

This will help me diagnose the exact issue! 🔍
