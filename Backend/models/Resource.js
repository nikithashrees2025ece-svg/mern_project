
const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    name: {
        type: String,
        required: [true, 'Resource name is required'],
        trim: true,
        minlength: [2, 'Resource name must contain at least 2 characters'],
        maxlength: [100, 'Resource name cannot exceed 100 characters']
    },

    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true,
        enum: {
            values: [
                'Books',
                'Clothing',
                'Electronics',
                'Furniture',
                'Food',
                'Other'
            ],
            message: 'Invalid resource category'
        }
    },

    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [5, 'Description must contain at least 5 characters'],
        maxlength: [500, 'Description cannot exceed 500 characters']
    },

    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Quantity must be a whole number'
        }
    },

    location: {
        type: String,
        default: '',
        trim: true,
        maxlength: [150, 'Location cannot exceed 150 characters']
    },

    contact: {
        type: String,
        default: '',
        trim: true,
        validate: {
            validator: function (value) {
                return value === '' || /^[0-9]{10}$/.test(value);
            },
            message: 'Contact number must contain exactly 10 digits'
        }
    },

    status: {
        type: String,
        enum: {
            values: ['Available', 'Claimed'],
            message: 'Invalid resource status'
        },
        default: 'Available'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Resource', resourceSchema);
