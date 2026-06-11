# Smart Dustbin Setup & Usage Guide

## System Overview

```
┌─────────────────┐
│    Frontend     │
│  (login.html)   │
└────────┬────────┘
         │ HTTP/HTTPS
         ▼
┌─────────────────────────────┐
│    Backend API Server       │
│    (Node.js + Express)      │
│    Port: 3000               │
└────────┬────────────────────┘
         │ SQLite Queries
         ▼
┌─────────────────────────────┐
│  User Database Directory    │
│  /backend/user_databases/   │
│                             │
│  ├─ user1@email.db         │
│  ├─ user2@email.db         │
│  ├─ user3@email.db         │
│  └─ ...                     │
└─────────────────────────────┘
```

## Initial Setup

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
# Already installed: express, cors, dotenv, jsonwebtoken, sqlite3
```

**Frontend:**
- No special installation needed
- Uses vanilla HTML/CSS/JavaScript
- Open login.html in a browser

### 2. Environment Configuration

Create/update `.env` file in backend directory:

```env
PORT=3000
JWT_SECRET=smart-dustbin-secret-key-2026
NODE_ENV=development
DATABASE_TYPE=sqlite
```

### 3. Start the Server

```bash
cd backend
npm start

# Output:
# ╔════════════════════════════════════════╗
# ║   Smart Dustbin Server Started         ║
# ╠════════════════════════════════════════╣
# ║   Port: 3000                            ║
# ║   Environment: development        ║
# ║   Database: SQLite (Per-User)          ║
# ║   URL: http://localhost:3000            ║
# ╚════════════════════════════════════════╝
```

### 4. Test the Server

```bash
# Check health
curl http://localhost:3000/health

# Response:
# {
#   "status": "OK",
#   "message": "Smart Dustbin Server is running",
#   "environment": "development"
# }
```

## User Flow

### Step 1: User Registration

**Frontend:**
```javascript
// User fills registration form
const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
    })
});

const data = await response.json();
localStorage.setItem('token', data.token);
// Redirects to dashboard
```

**Backend:**
- Creates new user in `john@example.com.db`
- Initializes all 6 tables
- Returns JWT token
- Database created at: `backend/user_databases/john@example.com.db`

### Step 2: User Login

**Frontend:**
```javascript
const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        email: 'john@example.com',
        password: 'password123'
    })
});

const { token } = await response.json();
localStorage.setItem('token', token);
// Redirects to dashboard
```

**Backend:**
- Verifies credentials
- Returns JWT token
- Loads user's database for session

### Step 3: Using the Dashboard

**Frontend (dashboard-script.js):**
```javascript
const token = localStorage.getItem('token');

// Get capacity
const response = await fetch('http://localhost:3000/api/dustbin/capacity', {
    headers: { 'Authorization': `Bearer ${token}` }
});

const data = await response.json();
console.log('Capacity:', data.capacity);
```

**Backend:**
- Verifies JWT token
- Extracts userId from token
- Queries user's specific database
- Returns only user's data

### Step 4: Add Waste

**Frontend:**
```javascript
const response = await fetch('http://localhost:3000/api/dustbin/add-waste', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
        weight: 2.5,
        notes: 'Plastic bottles'
    })
});

const data = await response.json();
// Result: { message, reward, statistics }
```

**Backend:**
1. Verifies token → Gets userId
2. Creates entry in waste_entries table
3. Calculates reward (weight * ₹10)
4. Updates statistics table
5. Logs activity
6. Returns updated stats

### Step 5: Get Statistics

**Frontend:**
```javascript
const response = await fetch('http://localhost:3000/api/dustbin/statistics', {
    headers: { 'Authorization': `Bearer ${token}` }
});

const stats = await response.json();
// {
//   total_weight: 10.5,
//   total_reward: 105,
//   total_entries: 5,
//   last_calculated: "2026-04-22..."
// }
```

## Database Files Location

### After First User Registration:

```
backend/
└── user_databases/
    └── john@example.com.db          ← User's SQLite database
```

### File Size:
- Initial: ~100-200 KB
- With data: Grows as needed (typically small)

### File Inspection:

You can inspect SQLite databases using:

```bash
# Windows: Download SQLite Browser or use command line
sqlite3 "backend/user_databases/john@example.com.db"

# List all tables
.tables

# View waste entries
SELECT * FROM waste_entries;

# View statistics
SELECT * FROM statistics;
```

## Important API Response Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Waste added successfully |
| 400 | Bad Request | Missing email in registration |
| 401 | Unauthorized | Invalid or missing token |
| 404 | Not Found | User database doesn't exist |
| 500 | Server Error | Database connection error |

## Debugging

### Check Database Files:
```bash
ls backend/user_databases/
# Should show: user@email.db files
```

### View Server Logs:
```bash
# Running server shows logs in console
npm start
# Look for: "Smart Dustbin Server Started"
```

### Test API Endpoints:

Using cURL or Postman:

```bash
# Test registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"123"}'

# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123"}'

# Test with token (replace TOKEN with actual token)
curl http://localhost:3000/api/dustbin/status \
  -H "Authorization: Bearer TOKEN"
```

## Troubleshooting

### Problem: "Cannot find module 'sqlite3'"
**Solution:**
```bash
npm install sqlite3
```

### Problem: Database directory not created
**Solution:**
- Directory is auto-created on first user registration
- Check permissions: `chmod 755 backend/user_databases/`

### Problem: Port 3000 already in use
**Solution:**
```bash
# Change PORT in .env
PORT=3001

# Or kill existing process:
# Windows: taskkill /PID {pid} /F
# Linux/Mac: kill -9 {pid}
```

### Problem: "Invalid token"
**Solution:**
- Verify token is in Authorization header
- Format: `Bearer {token}` (not just token)
- Check token hasn't expired

## File Structure Summary

```
Smart-Dustbin-Project/
├── frontend/
│   ├── login.html              ← User login page
│   ├── dashboard.html          ← Main dashboard
│   ├── login-script.js         ← Login logic
│   ├── dashboard-script.js     ← Dashboard logic
│   └── style.css               ← All styling
│
├── backend/
│   ├── server.js               ← Main server
│   ├── .env                    ← Configuration
│   ├── package.json            ← Dependencies
│   │
│   ├── database/
│   │   └── db.js               ← Database management
│   │
│   ├── models/
│   │   ├── UserModel.js        ← User operations
│   │   ├── DustbinModel.js     ← Dustbin operations
│   │   └── FingerprintModel.js ← Fingerprint auth
│   │
│   ├── routes/
│   │   ├── auth.js             ← Auth endpoints
│   │   ├── dustbin.js          ← Dustbin endpoints
│   │   ├── users.js            ← User endpoints
│   │   └── fingerprint.js      ← Fingerprint endpoints
│   │
│   ├── user_databases/         ← User-specific databases
│   │   ├── user1@email.db
│   │   ├── user2@email.db
│   │   └── ...
│   │
│   └── DATABASE_GUIDE.md       ← Complete DB documentation
│
└── hardware/
    ├── arduino/
    ├── sensors/
    └── biometric/
```

## Next Steps

1. ✅ Backend API with per-user databases
2. ✅ Frontend login and dashboard
3. ⏳ Hardware integration (Arduino)
4. ⏳ Mobile app (optional)
5. ⏳ Real-time notifications
6. ⏳ Advanced analytics

## Production Deployment

When deploying to production:

1. Update .env:
   ```env
   NODE_ENV=production
   JWT_SECRET=use-a-strong-random-key
   ```

2. Use process manager:
   ```bash
   npm install -g pm2
   pm2 start server.js
   ```

3. Set up SSL/HTTPS
4. Back up user_databases folder regularly
5. Monitor database file sizes

---

**Documentation Version**: 2.0  
**Last Updated**: April 2026
