
const express = require('express');

const router = express.Router();
const protect = require('../middleware/authMiddleware');

router.use(protect);

const {
    getNotifications,
    addNotification,
    markAllRead,
    deleteNotification
} = require('../controllers/notificationController');

// Get all notifications
router.get('/', getNotifications);

// Add notification
router.post('/', addNotification);

// Mark all as read
router.put('/read-all', markAllRead);

// Delete notification
router.delete('/:id', deleteNotification);

module.exports = router;
