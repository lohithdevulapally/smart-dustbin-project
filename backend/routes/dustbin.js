// Dustbin Routes
// Handles dustbin operations and waste tracking

const express = require('express');
const router = express.Router();
const DustbinModel = require('../models/DustbinModel');
const { verifyToken } = require('./auth');

/**
 * GET /api/dustbin/status
 * Get dustbin status
 */
router.get('/status', verifyToken, async (req, res) => {
    try {
        const status = await DustbinModel.getStatus(req.userId);
        res.json(status);
    } catch (error) {
        console.error('Error getting status:', error);
        res.status(500).json({ error: 'Failed to get status' });
    }
});

/**
 * POST /api/dustbin/add-waste
 * Add waste entry
 */
router.post('/add-waste', verifyToken, async (req, res) => {
    try {
        const { weight, notes } = req.body;

        if (!weight || weight <= 0) {
            return res.status(400).json({ error: 'Invalid weight' });
        }

        const result = await DustbinModel.addWasteEntry(req.userId, { weight, notes });
        const stats = await DustbinModel.getStatistics(req.userId);

        res.json({
            message: 'Waste added successfully',
            reward: weight * 10,
            statistics: stats
        });
    } catch (error) {
        console.error('Error adding waste:', error);
        res.status(500).json({ error: 'Failed to add waste' });
    }
});

/**
 * GET /api/dustbin/history
 * Get waste history
 */
router.get('/history', verifyToken, async (req, res) => {
    try {
        const limit = req.query.limit || 50;
        const history = await DustbinModel.getWasteHistory(req.userId, limit);
        res.json(history);
    } catch (error) {
        console.error('Error getting history:', error);
        res.status(500).json({ error: 'Failed to get history' });
    }
});

/**
 * GET /api/dustbin/statistics
 * Get dustbin statistics
 */
router.get('/statistics', verifyToken, async (req, res) => {
    try {
        const stats = await DustbinModel.getStatistics(req.userId);
        res.json(stats);
    } catch (error) {
        console.error('Error getting statistics:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

/**
 * POST /api/dustbin/unlock
 * Unlock dustbin
 */
router.post('/unlock', verifyToken, async (req, res) => {
    try {
        const result = await DustbinModel.unlock(req.userId);
        res.json(result);
    } catch (error) {
        console.error('Error unlocking dustbin:', error);
        res.status(500).json({ error: 'Failed to unlock dustbin' });
    }
});

/**
 * POST /api/dustbin/lock
 * Lock dustbin
 */
router.post('/lock', verifyToken, async (req, res) => {
    try {
        const result = await DustbinModel.lock(req.userId);
        res.json(result);
    } catch (error) {
        console.error('Error locking dustbin:', error);
        res.status(500).json({ error: 'Failed to lock dustbin' });
    }
});

/**
 * POST /api/dustbin/update-status
 * Update dustbin status
 */
router.post('/update-status', verifyToken, async (req, res) => {
    try {
        const { capacity, weight, isLocked } = req.body;
        
        await DustbinModel.updateStatus(req.userId, { capacity, weight, isLocked });
        const status = await DustbinModel.getStatus(req.userId);
        
        res.json({ message: 'Status updated', status });
    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

/**
 * GET /api/dustbin/capacity
 * Get current capacity
 */
router.get('/capacity', verifyToken, async (req, res) => {
    try {
        const status = await DustbinModel.getStatus(req.userId);
        res.json({ capacity: status.capacity_percentage || 0 });
    } catch (error) {
        console.error('Error getting capacity:', error);
        res.status(500).json({ error: 'Failed to get capacity' });
    }
});

/**
 * GET /api/dustbin/activity
 * Get activity logs
 */
router.get('/activity', verifyToken, async (req, res) => {
    try {
        const limit = req.query.limit || 50;
        const logs = await DustbinModel.getActivityLogs(req.userId, limit);
        res.json(logs);
    } catch (error) {
        console.error('Error getting activity:', error);
        res.status(500).json({ error: 'Failed to get activity logs' });
    }
});

module.exports = router;
