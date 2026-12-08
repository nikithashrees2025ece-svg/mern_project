
const express = require('express');
const cors = require('cors');
const logger = require('./config/logger');

// Import routes
const productRoutes = require('./routes/productRoutes');
const taskRoutes = require('./routes/taskRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const profileRoutes = require('./routes/profileRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Create Express application
const app = express();

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '1mb' }));

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'LifeLoop API is healthy'
    });
});

// API routes
app.use('/api/products', productRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// Home route
app.get('/', (req, res) => {
    res.status(200).send('LifeLoop Backend Server is Running!');
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Requested route not found.'
    });
});

// Centralized error handler
app.use((error, req, res, next) => {

    // If response has already started, pass error to Express
    if (res.headersSent) {
        return next(error);
    }

    logger.error('Server Error:', {
        message: error.message,
        stack: error.stack,
        path: req.originalUrl,
        method: req.method
    });

    // Invalid JSON
    if (
        error instanceof SyntaxError &&
        error.status === 400 &&
        'body' in error
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON request body.'
        });
    }

    // Request body too large
    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            message: 'Request body is too large.'
        });
    }

    // Generic server error
    return res.status(500).json({
        success: false,
        message: 'Internal Server Error. Please try again later.'
    });
});

module.exports = app;
