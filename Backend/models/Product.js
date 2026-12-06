
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    productName: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        minlength: [2, 'Product name must contain at least 2 characters'],
        maxlength: [100, 'Product name cannot exceed 100 characters']
    },

    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: {
            values: [
                'Food',
                'Dairy',
                'Beverages',
                'Medicine',
                'Personal Care',
                'Other'
            ],
            message: 'Invalid product category'
        }
    },

    manufacturingDate: {
        type: Date,
        required: [true, 'Manufacturing date is required'],
        validate: {
            validator: function (value) {
                return value <= new Date();
            },
            message: 'Manufacturing date cannot be in the future'
        }
    },

    expiryDate: {
        type: Date,
        required: [true, 'Expiry date is required'],
        validate: {
            validator: function (value) {
                return value > this.manufacturingDate;
            },
            message: 'Expiry date must be after manufacturing date'
        }
    },

    productQuantity: {
        type: Number,
        required: [true, 'Product quantity is required'],
        min: [1, 'Product quantity must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Product quantity must be a whole number'
        }
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
