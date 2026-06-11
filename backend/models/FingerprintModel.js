// Fingerprint Model
// Biometric authentication and fingerprint records

const db = require('../database/db');

class FingerprintModel {
    /**
     * Enroll new fingerprint
     */
    static async enrollFingerprint(userId, fingerprintData) {
        const { fingerprintHash, templateData } = fingerprintData;

        const query = `
            INSERT INTO fingerprints (fingerprint_hash, template_data, is_active)
            VALUES (?, ?, 1)
        `;

        return db.runQuery(userId, query, [fingerprintHash, templateData]);
    }

    /**
     * Verify fingerprint
     */
    static async verifyFingerprint(userId, fingerprintHash) {
        const query = `
            SELECT id, template_data, enrolled_at
            FROM fingerprints
            WHERE fingerprint_hash = ? AND is_active = 1
            LIMIT 1
        `;

        return db.getQuery(userId, query, [fingerprintHash]);
    }

    /**
     * Get all enrolled fingerprints
     */
    static async getEnrolledFingerprints(userId) {
        const query = `
            SELECT id, fingerprint_hash, enrolled_at
            FROM fingerprints
            WHERE is_active = 1
            ORDER BY enrolled_at DESC
        `;

        return db.getAllQuery(userId, query);
    }

    /**
     * Deactivate fingerprint
     */
    static async deactivateFingerprint(userId, fingerprintId) {
        const query = `
            UPDATE fingerprints
            SET is_active = 0
            WHERE id = ?
        `;

        return db.runQuery(userId, query, [fingerprintId]);
    }

    /**
     * Delete fingerprint
     */
    static async deleteFingerprint(userId, fingerprintId) {
        const query = `
            DELETE FROM fingerprints
            WHERE id = ?
        `;

        return db.runQuery(userId, query, [fingerprintId]);
    }

    /**
     * Check if fingerprint exists
     */
    static async fingerprintExists(userId, fingerprintHash) {
        const fingerprint = await this.verifyFingerprint(userId, fingerprintHash);
        return !!fingerprint;
    }
}

module.exports = FingerprintModel;
