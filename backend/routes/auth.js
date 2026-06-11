// Authentication Routes
// Handles user login, registration, and token management

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const UserModel = require('../models/UserModel');

const JWT_SECRET = process.env.JWT_SECRET || 'smart-dustbin-secret-key-2026';

/**
 * Middleware: Verify JWT token
 */
function verifyToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        req.email = decoded.email;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}

/**
 * POST /api/auth/register
 * Register new user
 */
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // Hash password
        const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

        // Create user in their database
        await UserModel.create(email, { email, name, passwordHash });

        // Generate token
        const token = jwt.sign(
            { userId: email, email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'User registered successfully',
            token,
            user: { email, name }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed', details: error.message });
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // Hash password
        const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

        // Verify user (try to get profile)
        const user = await UserModel.getProfile(email);

        if (!user || user.password_hash !== passwordHash) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { userId: email, email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: { email: user.email, name: user.name }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

/**
 * POST /api/auth/google
 * Google OAuth login
 */
router.post('/google', async (req, res) => {
    try {
        const { email, name, googleId } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email required' });
        }

        // Create or update user
        let user = await UserModel.getProfile(email);
        
        if (!user) {
            await UserModel.create(email, {
                email,
                name: name || 'Google User',
                passwordHash: googleId
            });
        }

        // Generate token
        const token = jwt.sign(
            { userId: email, email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Google login successful',
            token,
            user: { email, name: name || 'User' }
        });
    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({ error: 'Google login failed', details: error.message });
    }
});

/**
 * POST /api/auth/logout
 * Logout user (client-side only)
 */
router.post('/logout', verifyToken, (req, res) => {
    res.json({ message: 'Logged out successfully' });
});

/**
 * GET /api/auth/verify
 * Verify token
 */
router.get('/verify', verifyToken, (req, res) => {
    res.json({
        valid: true,
        userId: req.userId,
        email: req.email
    });
});

module.exports = { router, verifyToken };
