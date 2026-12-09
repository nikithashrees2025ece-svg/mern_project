
const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const connectDB = require('./config/db');
const app = require('./app');
const { initializeSocket } = require('./config/socket');
const logger = require('./config/logger');

const PORT = process.env.PORT || 5000;

// Start LifeLoop server
const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectDB();

        // Create HTTP server
        const server = http.createServer(app);

        // Initialize Socket.IO
        initializeSocket(server);

        // Start listening
       server.listen(PORT, '0.0.0.0', () => {
            logger.info(`LifeLoop Server running on port ${PORT}`);
        });

        // Handle server errors
        server.on('error', (error) => {
            logger.error('Server startup error:', {
                message: error.message,
                code: error.code
            });
        });

    } catch (error) {
        logger.error('Server startup failed:', {
            message: error.message
        });

        process.exit(1);
    }
};

startServer();
