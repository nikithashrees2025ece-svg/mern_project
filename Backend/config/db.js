
const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
    try {
        // Check MongoDB URI configuration
        if (!process.env.MONGO_URI) {
            logger.error('MONGO_URI is not configured.');
            process.exit(1);
            return;
        }

        // Connect to MongoDB
        const conn = await mongoose.connect(
            process.env.MONGO_URI,
            {
                serverSelectionTimeoutMS: 10000
            }
        );

        logger.info(`MongoDB Connected: ${conn.connection.host}`);

    } catch (error) {
        logger.error('Database Connection Error:', {
            message: error.message
        });

        process.exit(1);
    }
};

module.exports = connectDB;
