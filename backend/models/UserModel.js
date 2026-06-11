// User Model
// User data management with per-user database

const db = require("./db");

class UserModel {
  /**
   * Create new user
   */
  static async create(userId, userData) {
    const { email, name, passwordHash } = userData;

    const query = `
            INSERT INTO users (email, name, password_hash)
            VALUES (?, ?, ?)
        `;

    return db.runQuery(userId, query, [email, name, passwordHash]);
  }

  /**
   * Get user profile
   */
  static async getProfile(userId) {
    const query = `
            SELECT id, email, name, password_hash, created_at, updated_at
            FROM users
            WHERE email = ? OR id = ?
            LIMIT 1
        `;

    return db.getQuery(userId, query, [userId, userId]);
  }

  /**
   * Update user profile
   */
  static async updateProfile(userId, updates) {
    const { name } = updates;

    const query = `
            UPDATE users
            SET name = ?, updated_at = CURRENT_TIMESTAMP
            WHERE email = ? OR id = ?
        `;

    return db.runQuery(userId, query, [name, userId, userId]);
  }

  /**
   * Get user statistics
   */
  static async getStatistics(userId) {
    const query = `
            SELECT 
                total_weight,
                total_reward,
                total_entries,
                last_calculated
            FROM statistics
            LIMIT 1
        `;

    const stats = await db.getQuery(userId, query);
    return stats || { total_weight: 0, total_reward: 0, total_entries: 0 };
  }

  /**
   * Update user statistics
   */
  static async updateStatistics(userId, stats) {
    const { totalWeight, totalReward, totalEntries } = stats;

    const query = `
            UPDATE statistics
            SET total_weight = ?,
                total_reward = ?,
                total_entries = ?,
                last_calculated = CURRENT_TIMESTAMP
            WHERE id = 1
        `;

    return db.runQuery(userId, query, [totalWeight, totalReward, totalEntries]);
  }

  /**
   * Delete user account
   */
  static async deleteAccount(userId) {
    return db.deleteUserDatabase(userId);
  }
}

module.exports = UserModel;
