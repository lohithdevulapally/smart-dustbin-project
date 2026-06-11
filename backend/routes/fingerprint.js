// Fingerprint Routes
// Handles fingerprint enrollment and authentication

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const FingerprintModel = require('../models/FingerprintModel');
const { verifyToken } = require('./auth');

/**
 * POST /api/fingerprint/enroll
 * Enroll new fingerprint
 */
router.post('/enroll', verifyToken, async (req, res) => {
    try {
        const { templateData } = req.body;

        if (!templateData) {
            return res.status(400).json({ error: 'Template data required' });
        }

        // Hash fingerprint data
        const fingerprintHash = crypto.createHash('sha256').update(templateData).digest('hex');

        const result = await FingerprintModel.enrollFingerprint(req.userId, {
            fingerprintHash,
            templateData
        });

        res.json({
            message: 'Fingerprint enrolled successfully',
            fingerprintId: result.id
        });
    } catch (error) {
        console.error('Error enrolling fingerprint:', error);
        res.status(500).json({ error: 'Failed to enroll fingerprint' });
    }
});

/**
 * POST /api/fingerprint/verify
 * Verify fingerprint
 */
router.post('/verify', verifyToken, async (req, res) => {
    try {
        const { templateData } = req.body;

        if (!templateData) {
            return res.status(400).json({ error: 'Template data required' });
        }

        // Hash fingerprint
        const fingerprintHash = crypto.createHash('sha256').update(templateData).digest('hex');

        // Verify
        const fingerprint = await FingerprintModel.verifyFingerprint(req.userId, fingerprintHash);

        if (fingerprint) {
            res.json({
                authenticated: true,
                message: 'Fingerprint verified',
                fingerprintId: fingerprint.id
            });
        } else {
            res.status(401).json({
                authenticated: false,
                message: 'Fingerprint not recognized'
            });
        }
    } catch (error) {
        console.error('Error verifying fingerprint:', error);
        res.status(500).json({ error: 'Failed to verify fingerprint' });
    }
});

/**
 * GET /api/fingerprint/list
 * Get enrolled fingerprints
 */
router.get('/list', verifyToken, async (req, res) => {
    try {
        const fingerprints = await FingerprintModel.getEnrolledFingerprints(req.userId);
        res.json(fingerprints);
    } catch (error) {
        console.error('Error getting fingerprints:', error);
        res.status(500).json({ error: 'Failed to get fingerprints' });
    }
});

/**
 * DELETE /api/fingerprint/:id
 * Delete fingerprint
 */
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;

        await FingerprintModel.deleteFingerprint(req.userId, id);
        res.json({ message: 'Fingerprint deleted successfully' });
    } catch (error) {
        console.error('Error deleting fingerprint:', error);
        res.status(500).json({ error: 'Failed to delete fingerprint' });
    }
});

module.exports = router;
