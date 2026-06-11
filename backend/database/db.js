// Database Configuration
// Each user gets their own SQLite database

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database directory
const DB_DIR = path.join(__dirname, 'user_databases');

// Ensure database directory exists
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}

/**
 * Get or create user-specific database
 * @param {string} userId - User ID or email
 * @returns {sqlite3.Database} - Database connection
 */
function getUserDatabase(userId) {
    const sanitizedId = userId.replace(/[^a-zA-Z0-9._-]/g, '_');
    const dbPath = path.join(DB_DIR, `${sanitizedId}.db`);

    return new Promise((resolve, reject) => {
        const db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                reject(err);
            } else {
                // Initialize tables if new database
                initializeDatabase(db).then(() => {
                    resolve(db);
                }).catch(reject);
            }
        });
    });
}

/**
 * Initialize database tables
 * @param {sqlite3.Database} db - Database connection
 */
async function initializeDatabase(db) {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Users table
            db.run(`
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT UNIQUE,
                    name TEXT,
                    password_hash TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) reject(err);
            });

            // Waste entries table
            db.run(`
                CREATE TABLE IF NOT EXISTS waste_entries (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    weight REAL NOT NULL,
                    reward REAL DEFAULT 0,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    notes TEXT
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) reject(err);
            });

            // Dustbin status table
            db.run(`
                CREATE TABLE IF NOT EXISTS dustbin_status (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    capacity_percentage REAL DEFAULT 0,
                    weight_kg REAL DEFAULT 0,
                    is_locked INTEGER DEFAULT 1,
                    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) reject(err);
            });

            // Fingerprint records table
            db.run(`
                CREATE TABLE IF NOT EXISTS fingerprints (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    fingerprint_hash TEXT UNIQUE,
                    template_data TEXT,
                    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    is_active INTEGER DEFAULT 1
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) reject(err);
            });

            // Activity logs table
            db.run(`
                CREATE TABLE IF NOT EXISTS activity_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    action TEXT NOT NULL,
                    details TEXT,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) {
                    reject(err);
                } else {
                    resolve();
                }
            });

            // Statistics table
            db.run(`
                CREATE TABLE IF NOT EXISTS statistics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    total_weight REAL DEFAULT 0,
                    total_reward REAL DEFAULT 0,
                    total_entries INTEGER DEFAULT 0,
                    last_calculated DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err && !err.message.includes('already exists')) reject(err);
            });
        });
    });
}

/**
 * Run query on user's database
 * @param {string} userId - User ID
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 */
async function runQuery(userId, query, params = []) {
    try {
        const db = await getUserDatabase(userId);
        return new Promise((resolve, reject) => {
            db.run(query, params, function(err) {
                db.close();
                if (err) reject(err);
                else resolve({ id: this.lastID, changes: this.changes });
            });
        });
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

/**
 * Get all results from user's database
 * @param {string} userId - User ID
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 */
async function getAllQuery(userId, query, params = []) {
    try {
        const db = await getUserDatabase(userId);
        return new Promise((resolve, reject) => {
            db.all(query, params, (err, rows) => {
                db.close();
                if (err) reject(err);
                else resolve(rows);
            });
        });
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

/**
 * Get single result from user's database
 * @param {string} userId - User ID
 * @param {string} query - SQL query
 * @param {array} params - Query parameters
 */
async function getQuery(userId, query, params = []) {
    try {
        const db = await getUserDatabase(userId);
        return new Promise((resolve, reject) => {
            db.get(query, params, (err, row) => {
                db.close();
                if (err) reject(err);
                else resolve(row);
            });
        });
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

/**
 * Delete user database
 * @param {string} userId - User ID
 */
function deleteUserDatabase(userId) {
    try {
        const sanitizedId = userId.replace(/[^a-zA-Z0-9._-]/g, '_');
        const dbPath = path.join(DB_DIR, `${sanitizedId}.db`);
        if (fs.existsSync(dbPath)) {
            fs.unlinkSync(dbPath);
            console.log(`Deleted database for user: ${userId}`);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error deleting database:', error);
        return false;
    }
}

/**
 * Get list of all user databases
 */
function getAllUserDatabases() {
    try {
        const files = fs.readdirSync(DB_DIR).filter(f => f.endsWith('.db'));
        return files.map(f => f.replace('.db', ''));
    } catch (error) {
        console.error('Error reading databases:', error);
        return [];
    }
}

module.exports = {
    getUserDatabase,
    runQuery,
    getAllQuery,
    getQuery,
    deleteUserDatabase,
    getAllUserDatabases,
    initializeDatabase
};
