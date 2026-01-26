/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticate } = require('../middleware/auth');

/**
 * POST /api/users/create
 * Create a new user profile
 */
router.post('/create', (req, res) => {
    try {
        const { uid, email, displayName, role, skills = [], bio = '' } = req.body;

        // Validation
        if (!uid || !email || !displayName || !role) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: uid, email, displayName, role'
            });
        }

        if (!['beginner', 'mentor'].includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Role must be either "beginner" or "mentor"'
            });
        }

        // Check if user already exists
        if (db.getUser(uid)) {
            return res.status(400).json({
                success: false,
                error: 'User already exists'
            });
        }

        const user = db.createUser(uid, {
            email,
            displayName,
            role,
            skills,
            bio
        });

        res.status(201).json({
            success: true,
            data: user
        });

    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/users/:uid
 * Get user profile
 */
router.get('/:uid', authenticate, (req, res) => {
    try {
        const { uid } = req.params;
        const user = db.getUser(uid);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
        });

    } catch (error) {
        console.error('Error getting user:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * PUT /api/users/:uid
 * Update user profile
 */
router.put('/:uid', authenticate, (req, res) => {
    try {
        const { uid } = req.params;

        // Users can only update their own profile
        if (req.user.uid !== uid) {
            return res.status(403).json({
                success: false,
                error: 'You can only update your own profile'
            });
        }

        const { displayName, skills, bio } = req.body;
        const updates = {};

        if (displayName) updates.displayName = displayName;
        if (skills) updates.skills = skills;
        if (bio !== undefined) updates.bio = bio;

        const updatedUser = db.updateUser(uid, updates);

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            data: updatedUser
        });

    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
