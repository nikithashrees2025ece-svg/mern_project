
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    message: {
        type: String,
        required: [true, 'Notification message is required'],
        trim: true,
        minlength: [1, 'Notification message cannot be empty'],
        maxlength: [500, 'Notification message cannot exceed 500 characters']
    },

    type: {
        type: String,
        enum: {
            values: ['product', 'task', 'resource', 'general'],
            message: 'Invalid notification type'
        },
        default: 'general'
    },

    date: {
        type: Date,
        default: Date.now
    },

    read: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
