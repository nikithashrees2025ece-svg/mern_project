
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');

const protect = async (req, res, next) => {
    try {
        // Check authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Please login first.'
            });
        }

        // Validate Bearer token format
        const [scheme, token, ...extra] = authHeader.trim().split(/\s+/);

        if (
            scheme !== 'Bearer' ||
            !token ||
            extra.length > 0
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication header.'
            });
        }

        // Check JWT secret configuration
        if (!process.env.JWT_SECRET) {
            logger.error('JWT_SECRET is not configured.');

            return res.status(500).json({
                success: false,
                message: 'Server authentication configuration error.'
            });
        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Validate decoded user ID
        if (
            !decoded ||
            typeof decoded !== 'object' ||
            typeof decoded.id !== 'string' ||
            !decoded.id.trim()
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token.'
            });
        }

        // Find authenticated user without password
        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found. Please login again.'
            });
        }

        // Attach authenticated user
        req.user = user;

        next();

    } catch (error) {

        // Handle expired JWT
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Session expired. Please login again.'
            });
        }

        // Handle invalid JWT
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid authentication token.'
            });
        }

        // Log unexpected errors
        logger.error('Authentication Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            success: false,
            message: 'Authentication failed.'
        });
    }
};

module.exports = protect;
