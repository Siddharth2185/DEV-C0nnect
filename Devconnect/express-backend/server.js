/**
 * DevConnect Express.js Backend Server
 * Standalone backend for DevConnect mentorship platform
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import routes
const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const messageRoutes = require('./routes/messages');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'DevConnect API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/messages', messageRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to DevConnect API',
        version: '1.0.0',
        endpoints: {
            health: 'GET /health',
            users: {
                create: 'POST /api/users/create',
                get: 'GET /api/users/:uid',
                update: 'PUT /api/users/:uid'
            },
            projects: {
                create: 'POST /api/projects/create',
                getOpen: 'GET /api/projects/open',
                get: 'GET /api/projects/:id',
                accept: 'POST /api/projects/:id/accept'
            },
            messages: {
                send: 'POST /api/messages/send',
                get: 'GET /api/messages/:requestId'
            }
        },
        documentation: 'See README.md for full API documentation'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.path
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n🚀 DevConnect API Server Started');
    console.log('================================');
    console.log(`📡 Server running on: http://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
    console.log(`📚 API docs: http://localhost:${PORT}/`);
    console.log('================================\n');

    if (process.env.GEMINI_API_KEY) {
        console.log('✅ Gemini AI: Enabled');
    } else {
        console.log('⚠️  Gemini AI: Disabled (no API key)');
    }

    console.log('\n💡 Tip: Use x-user-id header for authentication');
    console.log('   Example: curl -H "x-user-id: user123" http://localhost:3000/api/projects/open\n');
});
