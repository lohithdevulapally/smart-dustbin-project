// User Routes
// Handles user profile and account management

const express = require('express');
const router = express.Router();
const UserModel = require('../models/UserModel');
const { verifyToken } = require('./auth');

/**
 * GET /api/users/profile
 * Get user profile
 */
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await UserModel.getProfile(req.userId);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Error getting profile:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

/**
 * PUT /api/users/profile
 * Update user profile
 */
router.put('/profile', verifyToken, async (req, res) => {
    try {
        const { name } = req.body;

        await UserModel.updateProfile(req.userId, { name });
        
        const user = await UserModel.getProfile(req.userId);
        res.json({ message: 'Profile updated', user });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * GET /api/users/statistics
 * Get user statistics
 */
router.get('/statistics', verifyToken, async (req, res) => {
    try {
        const stats = await UserModel.getStatistics(req.userId);
        res.json(stats);
    } catch (error) {
        console.error('Error getting statistics:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

/**
 * DELETE /api/users/account
 * Delete user account and database
 */
router.delete('/account', verifyToken, async (req, res) => {
    try {
        const { password } = req.body;

        // Verify password before deletion
        if (!password) {
            return res.status(400).json({ error: 'Password required for account deletion' });
        }

        // Delete user database
        const deleted = await UserModel.deleteAccount(req.userId);

        if (deleted) {
            res.json({ message: 'Account and database deleted successfully' });
        } else {
            res.status(500).json({ error: 'Failed to delete account' });
        }
    } catch (error) {
        console.error('Error deleting account:', error);
        res.status(500).json({ error: 'Failed to delete account' });
    }
});

module.exports = router;
