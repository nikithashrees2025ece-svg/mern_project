
const Notification = require('../models/Notification');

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

// ADD notification for the logged-in user
const addNotification = async (req, res) => {
    try {
        const { message, type } = req.body;

        if (!message) {
            return res.status(400).json({
                message: 'Notification message is required'
            });
        }

        const notification = await Notification.create({
            user: req.user.id,
            message,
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

        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({
            message: 'Error adding notification',
            error: error.message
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

        res.status(200).json({
            message: 'All notifications marked as read'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating notifications',
            error: error.message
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

        res.status(200).json({
            message: 'Notification deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error deleting notification',
            error: error.message
        });
    }
};

module.exports = {
    getNotifications,
    addNotification,
    markAllRead,
    deleteNotification
};
