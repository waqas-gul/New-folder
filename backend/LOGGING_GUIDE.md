# How to View Logs During Login

## 📍 Frontend Logs (Browser Console)

1. **Open Developer Tools**: Press `F12` in your browser
2. **Go to Console tab**: Click on "Console" at the top
3. **Try to Login**: Enter credentials and click the button
4. **Look for logs** with these prefixes:
   - 🔘 `[Login Page]` - Login button click events
   - 🔐 `[Frontend]` - Login request and response
   - ⏳ `[Frontend]` - Loading states
   - ✅ `[Frontend]` - Success messages
   - ❌ `[Frontend]` - Errors
   - 🔒 `[ProtectedRoute]` - Route protection checks
   - 💾 `[Frontend]` - Token storage

**Example Console Output:**
```
🔘 [Login Page] Submit button clicked
📝 [Login Page] Form data: { email: "admin@royalbuilder.com", passwordLength: 8 }
🔐 [Frontend] Login attempt started for: admin@royalbuilder.com
📤 [Frontend] Sending login request to backend...
✅ [Frontend] Login response received: { access_token: "eyJ...", token_type: "bearer" }
💾 [Frontend] Token saved to localStorage
🚀 [Login Page] Navigating to dashboard...
🔒 [ProtectedRoute] Checking authentication status...
✅ [ProtectedRoute] User authenticated
```

---

## 📍 Backend Logs (Terminal/Command Line)

1. **Look at the uvicorn terminal** where you started the backend server
2. **Try to Login**: Enter credentials and click the button
3. **Look for logs** with these prefixes:
   - 🔐 `[Backend]` - Login request received
   - 🔍 `[Backend]` - Database query
   - ✅ `[Backend]` - User found in database
   - ❌ `[Backend]` - Errors
   - 🔑 `[Backend]` - Password verification
   - 🎫 `[Backend]` - Token creation
   - 📤 `[Backend]` - Response sent

**Example Backend Output:**
```
============================================================
🔐 [Backend] LOGIN REQUEST RECEIVED
============================================================
📧 Username/Email: admin@royalbuilder.com
📝 Password provided: Yes
🔍 [Backend] Querying database for user...
✅ [Backend] User found in database: admin@royalbuilder.com
   - User ID: 1
   - User Name: Admin
   - User Role: admin
🔑 [Backend] Verifying password...
   - Password valid: True
🎫 [Backend] Creating access token...
✅ [Backend] Token created successfully
📤 [Backend] Returning response: {'access_token': 'eyJ...', 'token_type': 'bearer'}
============================================================
```

---

## ❓ What to Do Now

1. **Stop your server** (if it's running): Press `CTRL+C` in the uvicorn terminal
2. **Restart the backend**:
   ```powershell
   cd "c:\Users\WAQASI\Downloads\New folder\New folder\backend"
   .\venv\Scripts\python -m uvicorn app.main:app --reload
   ```

3. **Clear browser cache**: In browser DevTools (F12), right-click reload button and select "Empty cache and hard reload"
   
4. **Try logging in again** with:
   - Email: `admin@royalbuilder.com`
   - Password: `admin123`

5. **Capture the logs**:
   - **Browser Console** (F12) - screenshot or copy the output
   - **Backend Terminal** - screenshot or copy the output

6. **Send me the logs** so I can see exactly what's happening!

---

## 🔍 Common Issues to Look For

| Problem | What to Look For |
|---------|-----------------|
| User not found | "User NOT found in database" in backend logs |
| Wrong password | "Password valid: False" in backend logs |
| Token not created | Missing "Token created successfully" message |
| Navigation failed | "Navigating to dashboard" in console but stays on login page |
| Database connection issues | "Failed to create engine" or database connection errors |

---

## 📋 Quick Checklist

- [ ] Backend server is running and showing logs
- [ ] Backend shows "Application startup complete"
- [ ] Browser DevTools console is open
- [ ] localStorage is cleared (or browser cache cleared)
- [ ] Trying to login with email: `admin@royalbuilder.com`
- [ ] Password is: `admin123`
- [ ] All logs are visible in both console and terminal
