
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must contain at least 3 characters'],
        maxlength: [60, 'Name cannot exceed 60 characters']
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: [150, 'Email cannot exceed 150 characters'],
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please enter a valid email address'
        ]
    },

    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [
            /^[0-9]{10}$/,
            'Phone number must contain exactly 10 digits'
        ]
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must contain at least 8 characters'],
        maxlength: [128, 'Password cannot exceed 128 characters'],
        select: false
    }

}, {
    timestamps: true
});

// Remove password when converting a user document to JSON
userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('User', userSchema);
