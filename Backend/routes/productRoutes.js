
const express = require('express');

const router = express.Router();

const {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

// GET all products
router.get('/', getProducts);

// POST a new product
router.post('/', addProduct);

// PUT update a product
router.put('/:id', updateProduct);

// DELETE a product
router.delete('/:id', deleteProduct);

module.exports = router;
