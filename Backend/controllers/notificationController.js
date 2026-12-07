
const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

// GET notifications belonging to the logged-in user
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user.id
        })
            .sort({ date: -1 })
            .limit(50);

        res.status(200).json(notifications);

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching notifications',
            error: error.message
        });
    }
};


// ADD notification and send it instantly through Socket.IO
const addNotification = async (req, res) => {
    try {
        const { message, type } = req.body;

        if (
            typeof message !== 'string' ||
            !message.trim() ||
            message.length > 500
        ) {
            return res.status(400).json({
                message: 'Notification message is required (maximum 500 characters).'
            });
        }

        const notification = await Notification.create({
            user: req.user.id,
            message: message.trim(),
            type: type || 'general'
        });

        // Keep only this user's latest 50 notifications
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
                    $in: oldNotifications.map(item => item._id)
                }
            });
        }

        // Send notification instantly to this user's connected devices
        getIO()
            .to(req.user.id.toString())
            .emit('notification:new', notification);

        res.status(201).json(notification);

    } catch (error) {
        console.error('Add Notification Error:', error.message);

        res.status(500).json({
            message: 'Error adding notification'
        });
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
        getIO()
            .to(req.user.id.toString())
            .emit('notification:read-all');

        res.status(200).json({
            message: 'All notifications marked as read'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating notifications'
        });
    }
};


// DELETE only this user's notification
const deleteNotification = async (req, res) => {
    try {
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
        getIO()
            .to(req.user.id.toString())
            .emit('notification:deleted', {
                id: notification._id.toString()
            });

        res.status(200).json({
            message: 'Notification deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting notification'
        });
    }
};


module.exports = {
    getNotifications,
    addNotification,
    markAllRead,
    deleteNotification
};
