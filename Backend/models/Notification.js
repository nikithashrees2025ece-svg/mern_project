
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        enum: ['product', 'task', 'resource', 'general'],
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
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
