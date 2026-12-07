
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const connectDB = require('./config/db');

// Import routes
const productRoutes = require('./routes/productRoutes');
const taskRoutes = require('./routes/taskRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const profileRoutes = require('./routes/profileRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const http = require('http');
const { initializeSocket } = require('./config/socket');
// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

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
    res.send('LifeLoop Backend Server is Running!');
});

// Handle unknown routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    });
});

// Centralized error handler
app.use((error, req, res, next) => {
    console.error('Server Error:', error.message);

    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON request body'
        });
    }

    res.status(error.status || 500).json({
        success: false,
        message: error.status
            ? error.message
            : 'Internal Server Error'
    });
});

// Connect MongoDB
connectDB();

// Start server


// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Start server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`LifeLoop Server running on port ${PORT}`);
});