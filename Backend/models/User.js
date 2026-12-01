
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 60
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },

    phone: {
        type: String,
        required: true,
        match: /^[0-9]{10}$/
    },

    password: {
        type: String,
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
