# Smart Dustbin - Per-User Database System

## Overview

Each user in the Smart Dustbin system has their own isolated SQLite database. This ensures complete data separation and privacy between users.

## Database Architecture

### File Structure
```
backend/
├── database/
│   └── db.js                    # Database connection & management
├── models/
│   ├── UserModel.js             # User data management
│   ├── DustbinModel.js          # Dustbin operations & waste tracking
│   └── FingerprintModel.js      # Fingerprint authentication
├── routes/
│   ├── auth.js                  # Authentication endpoints
│   ├── dustbin.js               # Dustbin operations
│   ├── users.js                 # User management
│   └── fingerprint.js           # Fingerprint endpoints
└── user_databases/
    ├── user1@example.com.db     # User 1 database
    ├── user2@example.com.db     # User 2 database
    └── ...                       # More user databases
```

### User Database Location
- **Directory**: `backend/user_databases/`
- **File Naming**: `{sanitized_email}.db`
  - Example: `john.doe@gmail.com` → `john.doe@gmail.com.db`
  - Special characters replaced with `_`

## Database Schema

Each user database contains 7 tables:

### 1. Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    name TEXT,
    password_hash TEXT,
    created_at DATETIME,
    updated_at DATETIME
);
```

### 2. Waste Entries Table
```sql
CREATE TABLE waste_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    weight REAL NOT NULL,
    reward REAL DEFAULT 0,
    timestamp DATETIME,
    notes TEXT
);
```

### 3. Dustbin Status Table
```sql
CREATE TABLE dustbin_status (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    capacity_percentage REAL DEFAULT 0,
    weight_kg REAL DEFAULT 0,
    is_locked INTEGER DEFAULT 1,
    last_updated DATETIME
);
```

### 4. Fingerprints Table
```sql
CREATE TABLE fingerprints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fingerprint_hash TEXT UNIQUE,
    template_data TEXT,
    enrolled_at DATETIME,
    is_active INTEGER DEFAULT 1
);
```

### 5. Activity Logs Table
```sql
CREATE TABLE activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME
);
```

### 6. Statistics Table
```sql
CREATE TABLE statistics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total_weight REAL DEFAULT 0,
    total_reward REAL DEFAULT 0,
    total_entries INTEGER DEFAULT 0,
    last_calculated DATETIME
);
```

## API Endpoints

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "secure_password"
}

Response:
{
    "message": "User registered successfully",
    "token": "jwt_token_here",
    "user": {
        "email": "john@example.com",
        "name": "John Doe"
    }
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "secure_password"
}

Response:
{
    "message": "Login successful",
    "token": "jwt_token_here",
    "user": {
        "email": "john@example.com",
        "name": "John Doe"
    }
}
```

#### Google OAuth Login
```
POST /api/auth/google
Authorization: Bearer {token}
Content-Type: application/json

{
    "email": "john@example.com",
    "name": "John Doe",
    "googleId": "google_id_here"
}
```

#### Verify Token
```
GET /api/auth/verify
Authorization: Bearer {token}

Response:
{
    "valid": true,
    "userId": "john@example.com",
    "email": "john@example.com"
}
```

### Dustbin Operations

#### Add Waste Entry
```
POST /api/dustbin/add-waste
Authorization: Bearer {token}
Content-Type: application/json

{
    "weight": 2.5,
    "notes": "Plastic waste"
}

Response:
{
    "message": "Waste added successfully",
    "reward": 25,
    "statistics": {
        "total_weight": 10.5,
        "total_reward": 105,
        "total_entries": 5
    }
}
```

#### Get Waste History
```
GET /api/dustbin/history?limit=50
Authorization: Bearer {token}

Response:
[
    {
        "id": 1,
        "weight": 2.5,
        "reward": 25,
        "timestamp": "2026-04-22T10:30:00",
        "notes": "Plastic waste"
    },
    ...
]
```

#### Get Dustbin Status
```
GET /api/dustbin/status
Authorization: Bearer {token}

Response:
{
    "capacity_percentage": 65.5,
    "weight_kg": 6.55,
    "is_locked": 1,
    "last_updated": "2026-04-22T10:30:00"
}
```

#### Update Dustbin Status
```
POST /api/dustbin/update-status
Authorization: Bearer {token}
Content-Type: application/json

{
    "capacity": 75.0,
    "weight": 7.5,
    "isLocked": true
}
```

#### Unlock Dustbin
```
POST /api/dustbin/unlock
Authorization: Bearer {token}
```

#### Lock Dustbin
```
POST /api/dustbin/lock
Authorization: Bearer {token}
```

#### Get Statistics
```
GET /api/dustbin/statistics
Authorization: Bearer {token}

Response:
{
    "total_weight": 10.5,
    "total_reward": 105,
    "total_entries": 5,
    "last_calculated": "2026-04-22T10:30:00"
}
```

### User Management

#### Get User Profile
```
GET /api/users/profile
Authorization: Bearer {token}

Response:
{
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe",
    "created_at": "2026-04-20T15:30:00",
    "updated_at": "2026-04-22T10:30:00"
}
```

#### Update User Profile
```
PUT /api/users/profile
Authorization: Bearer {token}
Content-Type: application/json

{
    "name": "John Updated"
}
```

#### Get User Statistics
```
GET /api/users/statistics
Authorization: Bearer {token}
```

#### Delete Account
```
DELETE /api/users/account
Authorization: Bearer {token}
Content-Type: application/json

{
    "password": "user_password"
}
```

### Fingerprint Authentication

#### Enroll Fingerprint
```
POST /api/fingerprint/enroll
Authorization: Bearer {token}
Content-Type: application/json

{
    "templateData": "fingerprint_template_data_here"
}

Response:
{
    "message": "Fingerprint enrolled successfully",
    "fingerprintId": 1
}
```

#### Verify Fingerprint
```
POST /api/fingerprint/verify
Authorization: Bearer {token}
Content-Type: application/json

{
    "templateData": "fingerprint_template_data_here"
}

Response:
{
    "authenticated": true,
    "message": "Fingerprint verified",
    "fingerprintId": 1
}
```

#### List Enrolled Fingerprints
```
GET /api/fingerprint/list
Authorization: Bearer {token}

Response:
[
    {
        "id": 1,
        "fingerprint_hash": "hash_value",
        "enrolled_at": "2026-04-20T15:30:00"
    }
]
```

#### Delete Fingerprint
```
DELETE /api/fingerprint/{id}
Authorization: Bearer {token}
```

## Key Features

### 1. **Complete Data Isolation**
- Each user has a completely separate database
- No data sharing between users
- Maximum privacy and security

### 2. **Automatic Database Creation**
- Databases are automatically created when a user registers
- Tables are initialized on first connection
- No manual setup required

### 3. **JWT Authentication**
- Token-based authentication
- Stateless API design
- Secure user identification

### 4. **Per-User Operations**
All database operations are automatically scoped to the authenticated user:
```javascript
// Database calls automatically use user's database
const history = await DustbinModel.getWasteHistory(req.userId);
// Uses: backend/user_databases/{req.userId}.db
```

### 5. **Activity Logging**
- All important actions are logged
- Automatic timestamp recording
- Activity history per user

## Database Functions (database/db.js)

### `getUserDatabase(userId)`
Gets or creates a user's SQLite database connection.

### `runQuery(userId, query, params)`
Execute INSERT, UPDATE, DELETE operations.

### `getAllQuery(userId, query, params)`
Fetch multiple rows.

### `getQuery(userId, query, params)`
Fetch a single row.

### `deleteUserDatabase(userId)`
Permanently delete user's database.

### `getAllUserDatabases()`
Get list of all user databases.

## Environment Variables

```env
PORT=3000
JWT_SECRET=smart-dustbin-secret-key-2026
NODE_ENV=development
DATABASE_TYPE=sqlite
```

## Security Considerations

1. **Password Hashing**: Passwords are hashed using SHA-256
2. **JWT Tokens**: All API calls require valid JWT token
3. **Data Isolation**: Each user can only access their own database
4. **Input Validation**: All inputs are validated before database operations
5. **Error Handling**: Sensitive information is not exposed in error messages

## Scalability

- **Thousands of Users**: Each user database is independent and lightweight
- **No Central Bottleneck**: SQLite files scale without affecting other users
- **Easy Backup**: Each user database can be backed up independently
- **Migration Ready**: Can be migrated to distributed databases (MongoDB, PostgreSQL) per user

## Development

### Running the Server
```bash
npm start
# or with auto-reload
npm run dev
```

### Testing the API
Use the provided API documentation above with tools like:
- Postman
- cURL
- Insomnia
- Thunder Client (VS Code)

### Example Flow
1. User registers → creates new database
2. User logs in → receives JWT token
3. User adds waste → data stored in their database
4. User gets statistics → data retrieved from their database
5. User deletes account → their database is deleted

---

**Version**: 2.0.0  
**Last Updated**: April 2026  
**Author**: Smart Dustbin Project
