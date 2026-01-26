/**
 * Project Request Routes
 */

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database');
const { authenticate, requireRole } = require('../middleware/auth');
const GeminiService = require('../services/gemini');

// Initialize Gemini service
const geminiService = new GeminiService(process.env.GEMINI_API_KEY);

/**
 * POST /api/projects/create
 * Create a new project request (Beginner only)
 */
router.post('/create', authenticate, requireRole('beginner'), async (req, res) => {
    try {
        const { title, description, tags = [] } = req.body;

        // Validation
        if (!title || !description) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: title, description'
            });
        }

        // Generate AI categories
        console.log('🤖 Generating AI categories for project...');
        const aiCategories = await geminiService.categorizeProject(title, description);

        const projectId = uuidv4();
        const project = db.createProjectRequest(projectId, {
            title,
            description,
            tags,
            aiCategories,
            requesterId: req.user.uid,
            requesterName: req.user.displayName,
            mentorId: null,
            mentorName: null
        });

        res.status(201).json({
            success: true,
            data: project
        });

    } catch (error) {
        console.error('Error creating project request:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/projects/open
 * Get all open project requests
 */
router.get('/open', authenticate, (req, res) => {
    try {
        const openProjects = db.getOpenProjectRequests();

        res.json({
            success: true,
            data: openProjects,
            count: openProjects.length
        });

    } catch (error) {
        console.error('Error getting open projects:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/projects/:id
 * Get a specific project request
 */
router.get('/:id', authenticate, (req, res) => {
    try {
        const { id } = req.params;
        const project = db.getProjectRequest(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project request not found'
            });
        }

        res.json({
            success: true,
            data: project
        });

    } catch (error) {
        console.error('Error getting project:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/projects/:id/accept
 * Accept a project request (Mentor only)
 */
router.post('/:id/accept', authenticate, requireRole('mentor'), (req, res) => {
    try {
        const { id } = req.params;
        const project = db.getProjectRequest(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project request not found'
            });
        }

        if (project.status !== 'open') {
            return res.status(400).json({
                success: false,
                error: 'Project request is not open'
            });
        }

        const updatedProject = db.updateProjectRequest(id, {
            status: 'matched',
            mentorId: req.user.uid,
            mentorName: req.user.displayName,
            matchedAt: new Date().toISOString()
        });

        res.json({
            success: true,
            data: updatedProject,
            message: 'Successfully matched with project request'
        });

    } catch (error) {
        console.error('Error accepting project:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
