
const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },

    phone: {
        type: String,
        default: '',
        maxlength: 10
    },

    location: {
        type: String,
        default: '',
        maxlength: 150
    }

}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
