// Dustbin Model
// Dustbin status and waste tracking

const db = require('../database/db');

class DustbinModel {
    /**
     * Add waste entry
     */
    static async addWasteEntry(userId, wasteData) {
        const { weight, notes } = wasteData;
        const reward = weight * 10; // ₹10 per kg

        const query = `
            INSERT INTO waste_entries (weight, reward, notes)
            VALUES (?, ?, ?)
        `;

        const result = await db.runQuery(userId, query, [weight, reward, notes || null]);
        
        // Update statistics
        await this.updateStatistics(userId);
        
        // Log activity
        await this.logActivity(userId, 'waste_added', `Added ${weight}kg waste`);
        
        return result;
    }

    /**
     * Get waste history
     */
    static async getWasteHistory(userId, limit = 50) {
        const query = `
            SELECT id, weight, reward, timestamp, notes
            FROM waste_entries
            ORDER BY timestamp DESC
            LIMIT ?
        `;

        return db.getAllQuery(userId, query, [limit]);
    }

    /**
     * Get dustbin status
     */
    static async getStatus(userId) {
        const query = `
            SELECT capacity_percentage, weight_kg, is_locked, last_updated
            FROM dustbin_status
            LIMIT 1
        `;

        let status = await db.getQuery(userId, query);
        
        if (!status) {
            // Initialize status
            await db.runQuery(userId, `
                INSERT INTO dustbin_status (capacity_percentage, weight_kg, is_locked)
                VALUES (0, 0, 1)
            `);
            status = { capacity_percentage: 0, weight_kg: 0, is_locked: 1 };
        }
        
        return status;
    }

    /**
     * Update dustbin status
     */
    static async updateStatus(userId, statusData) {
        const { capacity, weight, isLocked } = statusData;

        const query = `
            UPDATE dustbin_status
            SET capacity_percentage = ?,
                weight_kg = ?,
                is_locked = ?,
                last_updated = CURRENT_TIMESTAMP
            WHERE id = 1
        `;

        return db.runQuery(userId, query, [capacity, weight, isLocked ? 1 : 0]);
    }

    /**
     * Unlock dustbin
     */
    static async unlock(userId) {
        await this.updateStatus(userId, { capacity: null, weight: null, isLocked: false });
        await this.logActivity(userId, 'dustbin_unlocked', 'Dustbin lid unlocked');
        return { success: true, message: 'Dustbin unlocked' };
    }

    /**
     * Lock dustbin
     */
    static async lock(userId) {
        await this.updateStatus(userId, { capacity: null, weight: null, isLocked: true });
        await this.logActivity(userId, 'dustbin_locked', 'Dustbin lid locked');
        return { success: true, message: 'Dustbin locked' };
    }

    /**
     * Update statistics
     */
    static async updateStatistics(userId) {
        const wasteQuery = `
            SELECT COUNT(*) as count, SUM(weight) as total_weight, SUM(reward) as total_reward
            FROM waste_entries
        `;

        const result = await db.getQuery(userId, wasteQuery);
        
        const query = `
            UPDATE statistics
            SET total_weight = ?,
                total_reward = ?,
                total_entries = ?,
                last_calculated = CURRENT_TIMESTAMP
            WHERE id = 1
        `;

        return db.runQuery(userId, query, [
            result?.total_weight || 0,
            result?.total_reward || 0,
            result?.count || 0
        ]);
    }

    /**
     * Get statistics
     */
    static async getStatistics(userId) {
        const query = `
            SELECT total_weight, total_reward, total_entries, last_calculated
            FROM statistics
            LIMIT 1
        `;

        let stats = await db.getQuery(userId, query);
        
        if (!stats) {
            await db.runQuery(userId, `
                INSERT INTO statistics (total_weight, total_reward, total_entries)
                VALUES (0, 0, 0)
            `);
            stats = { total_weight: 0, total_reward: 0, total_entries: 0 };
        }
        
        return stats;
    }

    /**
     * Log activity
     */
    static async logActivity(userId, action, details) {
        const query = `
            INSERT INTO activity_logs (action, details)
            VALUES (?, ?)
        `;

        return db.runQuery(userId, query, [action, details]);
    }

    /**
     * Get activity logs
     */
    static async getActivityLogs(userId, limit = 100) {
        const query = `
            SELECT id, action, details, timestamp
            FROM activity_logs
            ORDER BY timestamp DESC
            LIMIT ?
        `;

        return db.getAllQuery(userId, query, [limit]);
    }

    /**
     * Clear old logs
     */
    static async clearOldLogs(userId, daysOld = 30) {
        const query = `
            DELETE FROM activity_logs
            WHERE timestamp < datetime('now', '-' || ? || ' days')
        `;

        return db.runQuery(userId, query, [daysOld]);
    }
}

module.exports = DustbinModel;
