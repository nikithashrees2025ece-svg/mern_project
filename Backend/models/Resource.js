
const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    location: {
        type: String,
        default: ''
    },

    contact: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: ['Available', 'Claimed'],
        default: 'Available'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Resource', resourceSchema);
