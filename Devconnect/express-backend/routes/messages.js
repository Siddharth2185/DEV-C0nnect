/**
 * Message Routes
 */

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database');
const { authenticate } = require('../middleware/auth');

/**
 * POST /api/messages/send
 * Send a message in a project request conversation
 */
router.post('/send', authenticate, (req, res) => {
    try {
        const { requestId, content } = req.body;

        // Validation
        if (!requestId || !content) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: requestId, content'
            });
        }

        // Verify project request exists
        const project = db.getProjectRequest(requestId);
        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project request not found'
            });
        }

        // Verify user is part of this conversation
        if (req.user.uid !== project.requesterId && req.user.uid !== project.mentorId) {
            return res.status(403).json({
                success: false,
                error: 'You are not part of this conversation'
            });
        }

        const messageId = uuidv4();
        const message = db.createMessage(messageId, {
            requestId,
            senderId: req.user.uid,
            senderName: req.user.displayName,
            content
        });

        res.status(201).json({
            success: true,
            data: message
        });

    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/messages/:requestId
 * Get all messages for a project request
 */
router.get('/:requestId', authenticate, (req, res) => {
    try {
        const { requestId } = req.params;

        // Verify project request exists
        const project = db.getProjectRequest(requestId);
        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project request not found'
            });
        }

        // Verify user is part of this conversation
        if (req.user.uid !== project.requesterId && req.user.uid !== project.mentorId) {
            return res.status(403).json({
                success: false,
                error: 'You are not part of this conversation'
            });
        }

        const messages = db.getMessagesByRequestId(requestId);

        res.json({
            success: true,
            data: messages,
            count: messages.length
        });

    } catch (error) {
        console.error('Error getting messages:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
