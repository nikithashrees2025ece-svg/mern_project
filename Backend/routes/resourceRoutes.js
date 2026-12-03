
const express = require('express');

const router = express.Router();
const protect = require('../middleware/authMiddleware');

router.use(protect);

const {
    getResources,
    addResource,
    updateResource,
    deleteResource
} = require('../controllers/resourceController');

// GET all resources
router.get('/', getResources);

// POST a new resource
router.post('/', addResource);

// PUT update a resource
router.put('/:id', updateResource);

// DELETE a resource
router.delete('/:id', deleteResource);

module.exports = router;
