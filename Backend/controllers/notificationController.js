
const Notification = require('../models/Notification');

// GET all notifications
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find()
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

// ADD notification
const addNotification = async (req, res) => {
    try {
        const { message, type } = req.body;

        if (!message) {
            return res.status(400).json({
                message: 'Notification message is required'
            });
        }

        const notification = await Notification.create({
            message,
            type: type || 'general'
        });

        // Keep only the latest 50 notifications
        const oldNotifications = await Notification.find()
            .sort({ date: -1 })
            .skip(50)
            .select('_id');

        if (oldNotifications.length > 0) {
            await Notification.deleteMany({
                _id: { $in: oldNotifications.map(item => item._id) }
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

// MARK all notifications as read
const markAllRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { read: false },
            { $set: { read: true } }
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

// DELETE notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndDelete(
            req.params.id
        );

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
