
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { getIO } = require('../config/socket');
const logger = require('../config/logger');

// Permitted product fields
const allowedFields = [
    'productName',
    'category',
    'manufacturingDate',
    'expiryDate',
    'productQuantity'
];

// Validate request body
const validateProductBody = (body) => {
    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        return false;
    }

    const keys = Object.keys(body);

    if (keys.length === 0) {
        return false;
    }

    return keys.every((key) => allowedFields.includes(key));
};

// Emit real-time product updates safely
const emitProductChange = (userId, action) => {
    try {
        getIO()
            .to(userId.toString())
            .emit('product:changed', { action });
    } catch (error) {
        logger.error('Product Socket Error:', {
            message: error.message
        });
    }
};

// Handle database errors
const handleProductError = (res, error, operation) => {
    if (
        error.name === 'ValidationError' ||
        error.name === 'CastError'
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'A duplicate product record already exists.'
        });
    }

    logger.error(`Product ${operation} Error:`, {
        message: error.message,
        stack: error.stack
    });

    return res.status(500).json({
        success: false,
        message: `Unable to ${operation} product. Please try again.`
    });
};


// ======================================
// GET PRODUCTS
// ======================================

const getProducts = async (req, res) => {
    try {
        const products = await Product.find({
            user: req.user.id
        });

        return res.status(200).json(products);

    } catch (error) {
        return handleProductError(res, error, 'fetch');
    }
};


// ======================================
// ADD PRODUCT
// ======================================

const addProduct = async (req, res) => {
    try {
        if (!validateProductBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product fields.'
            });
        }

        // Quantity must be a positive whole number
        if (
            typeof req.body.productQuantity !== 'number' ||
            !Number.isInteger(req.body.productQuantity) ||
            req.body.productQuantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Product quantity must be a positive whole number.'
            });
        }

        // Create product using only permitted fields
        const productData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                productData[field] = req.body[field];
            }
        });

        const product = await Product.create({
            ...productData,
            user: req.user.id
        });

        emitProductChange(req.user.id, 'created');

        return res.status(201).json(product);

    } catch (error) {
        return handleProductError(res, error, 'create');
    }
};


// ======================================
// UPDATE PRODUCT
// ======================================

const updateProduct = async (req, res) => {
    try {
        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        if (!validateProductBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product fields.'
            });
        }

        // Validate quantity if supplied
        if (
            req.body.productQuantity !== undefined &&
            (
                typeof req.body.productQuantity !== 'number' ||
                !Number.isInteger(req.body.productQuantity) ||
                req.body.productQuantity < 1
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Product quantity must be a positive whole number.'
            });
        }

        // Find only the logged-in user's product
        const product = await Product.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Update only permitted fields
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                product[field] = req.body[field];
            }
        });

        // Save runs full document validation,
        // including manufacturing and expiry date validation
        await product.save();

        emitProductChange(req.user.id, 'updated');

        return res.status(200).json(product);

    } catch (error) {
        return handleProductError(res, error, 'update');
    }
};


// ======================================
// DELETE PRODUCT
// ======================================

const deleteProduct = async (req, res) => {
    try {
        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID.'
            });
        }

        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        emitProductChange(req.user.id, 'deleted');

        return res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        return handleProductError(res, error, 'delete');
    }
};


module.exports = {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
};
