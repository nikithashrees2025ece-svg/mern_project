
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const logger = require('./logger');

let io;

const initializeSocket = (httpServer) => {

    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:5173',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Authenticate socket connections using JWT
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token || typeof token !== 'string') {
                return next(new Error('Authentication required'));
            }

            if (!process.env.JWT_SECRET) {
                logger.error('JWT_SECRET is not configured.');
                return next(new Error('Authentication service unavailable'));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                { algorithms: ['HS256'] }
            );

            if (
                !decoded ||
                typeof decoded.id !== 'string' ||
                !mongoose.isValidObjectId(decoded.id)
            ) {
                return next(new Error('Invalid authentication token'));
            }

            const user = await User.findById(decoded.id)
                .select('-password');

            if (!user) {
                return next(new Error('User not found'));
            }

            socket.user = user;

            next();

        } catch (error) {
            logger.warn('Socket authentication failed:', {
                message: error.message
            });

            next(new Error('Invalid or expired authentication token'));
        }
    });

    // Handle authenticated connections
    io.on('connection', (socket) => {

        const userRoom = socket.user._id.toString();

        socket.join(userRoom);

        logger.info('Socket user connected:', {
            userId: userRoom
        });

        socket.on('disconnect', (reason) => {
            logger.info('Socket user disconnected:', {
                userId: userRoom,
                reason
            });
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO has not been initialized');
    }

    return io;
};

module.exports = {
    initializeSocket,
    getIO
};
