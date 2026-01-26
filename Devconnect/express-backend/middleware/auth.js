/**
 * Authentication Middleware
 * Simple user ID-based authentication for development
 */

const db = require('../database');

/**
 * Middleware to validate user exists and extract user info
 */
function authenticate(req, res, next) {
    const userId = req.headers['x-user-id'];

    if (!userId) {
        return res.status(401).json({
            success: false,
            error: 'Missing x-user-id header'
        });
    }

    const user = db.getUser(userId);
    if (!user) {
        return res.status(401).json({
            success: false,
            error: 'User not found. Please create a user first.'
        });
    }

    req.user = user;
    next();
}

/**
 * Middleware to check if user has a specific role
 */
function requireRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({
                success: false,
                error: `This endpoint requires ${role} role. Your role: ${req.user.role}`
            });
        }
        next();
    };
}

module.exports = {
    authenticate,
    requireRole
};
