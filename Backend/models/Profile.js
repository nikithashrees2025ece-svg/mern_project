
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
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must contain at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters']
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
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
        default: '',
        trim: true,
        validate: {
            validator: function (value) {
                return value === '' || /^[0-9]{10}$/.test(value);
            },
            message: 'Phone number must contain exactly 10 digits'
        }
    },

    location: {
        type: String,
        default: '',
        trim: true,
        maxlength: [150, 'Location cannot exceed 150 characters']
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Profile', profileSchema);
