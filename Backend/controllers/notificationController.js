
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');
const logger = require('../config/logger');

const allowedFields = ['message', 'type'];

const allowedTypes = [
    'product',
    'task',
    'resource',
    'general'
];

// Safely send Socket.IO events
const emitNotificationEvent = (userId, event, data) => {
    try {
        const socket = getIO().to(userId.toString());

        // Emit without a second argument when data is undefined
        if (data === undefined) {
            socket.emit(event);
        } else {
            socket.emit(event, data);
        }

    } catch (error) {
        logger.error('Notification Socket Error:', {
            message: error.message
        });
    }
};

// Handle database errors safely
const handleNotificationError = (res, error, operation) => {
    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Duplicate notification record.'
        });
    }

    logger.error(`Notification ${operation} Error:`, {
        message: error.message,
        stack: error.stack
    });

    return res.status(500).json({
        success: false,
        message: `Unable to ${operation} notifications. Please try again.`
    });
};

// GET notifications belonging to the logged-in user
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user.id
        })
            .sort({ date: -1 })
            .limit(50);

        return res.status(200).json(notifications);

    } catch (error) {
        return handleNotificationError(res, error, 'fetch');
    }
};

// ADD notification and send it instantly through Socket.IO
const addNotification = async (req, res) => {
    try {
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification data.'
            });
        }

        const fields = Object.keys(req.body);

        if (
            fields.length === 0 ||
            !fields.every((field) => allowedFields.includes(field))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification fields.'
            });
        }

        const { message, type } = req.body;

        if (
            typeof message !== 'string' ||
            !message.trim() ||
            message.trim().length > 500
        ) {
            return res.status(400).json({
                success: false,
                message: 'Notification message is required (maximum 500 characters).'
            });
        }

        if (
            type !== undefined &&
            (
                typeof type !== 'string' ||
                !allowedTypes.includes(type)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification type.'
            });
        }

        const notification = await Notification.create({
            user: req.user.id,
            message: message.trim(),
            type: type || 'general'
        });

        // Keep only this user's latest 50 notifications
        try {
            const oldNotifications = await Notification.find({
                user: req.user.id
            })
                .sort({ date: -1 })
                .skip(50)
                .select('_id');

            if (oldNotifications.length > 0) {
                await Notification.deleteMany({
                    user: req.user.id,
                    _id: {
                        $in: oldNotifications.map(
                            (item) => item._id
                        )
                    }
                });
            }

        } catch (cleanupError) {
            logger.warn('Old notification cleanup failed:', {
                message: cleanupError.message
            });
        }

        // Send notification to this user's connected devices
        emitNotificationEvent(
            req.user.id,
            'notification:new',
            notification
        );

        return res.status(201).json(notification);

    } catch (error) {
        return handleNotificationError(res, error, 'create');
    }
};

// MARK only this user's notifications as read
const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                user: req.user.id,
                read: false
            },
            {
                $set: { read: true }
            }
        );

        // Notify this user's connected devices
        emitNotificationEvent(
            req.user.id,
            'notification:read-all'
        );

        return res.status(200).json({
            message: 'All notifications marked as read'
        });

    } catch (error) {
        return handleNotificationError(res, error, 'update');
    }
};

// DELETE only this user's notification
const deleteNotification = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid notification ID.'
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!notification) {
            return res.status(404).json({
                message: 'Notification not found'
            });
        }

        // Notify this user's connected devices
        emitNotificationEvent(
            req.user.id,
            'notification:deleted',
            {
                id: notification._id.toString()
            }
        );

        return res.status(200).json({
            message: 'Notification deleted successfully'
        });

    } catch (error) {
        return handleNotificationError(res, error, 'delete');
    }
};

module.exports = {
    getNotifications,
    addNotification,
    markAllRead,
    deleteNotification
};
