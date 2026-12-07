
const Product = require('../models/Product');
const { getIO } = require('../config/socket');

// Get products belonging to the logged-in user
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({ user: req.user.id });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a product for the logged-in user
const addProduct = async (req, res) => {
    try {
        const product = await Product.create({
            ...req.body,
            user: req.user.id
        });

        getIO().to(req.user.id.toString()).emit('product:changed', {
            action: 'created'
        });

        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update only the logged-in user's product
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        getIO().to(req.user.id.toString()).emit('product:changed', {
            action: 'updated'
        });

        res.status(200).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete only the logged-in user's product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        getIO().to(req.user.id.toString()).emit('product:changed', {
            action: 'deleted'
        });

        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
};
