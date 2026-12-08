
const mongoose = require('mongoose');
const Resource = require('../models/Resource');
const { getIO } = require('../config/socket');
const logger = require('../config/logger');

// Fields users are allowed to create or update
const allowedFields = [
    'name',
    'category',
    'description',
    'quantity',
    'location',
    'contact',
    'status'
];

// Validate request body
const validateResourceBody = (body) => {
    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        return false;
    }

    const keys = Object.keys(body);

    return (
        keys.length > 0 &&
        keys.every((key) => allowedFields.includes(key))
    );
};

// Safely broadcast resource changes to all users
const emitResourceChange = (action, resourceId) => {
    try {
        getIO().emit('resource:changed', {
            action,
            resourceId: resourceId.toString()
        });
    } catch (error) {
        logger.error('Resource Socket Error:', {
            message: error.message
        });
    }
};

// Handle database errors
const handleResourceError = (res, error, operation) => {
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
            message: 'A duplicate resource record already exists.'
        });
    }

    logger.error(`Resource ${operation} Error:`, {
        message: error.message,
        stack: error.stack
    });

    return res.status(500).json({
        success: false,
        message: `Unable to ${operation} resource. Please try again.`
    });
};


// ======================================
// GET ALL COMMUNITY RESOURCES
// ======================================

const getResources = async (req, res) => {
    try {
        const resources = await Resource.find().lean();

        const resourcesWithOwnership = resources.map((resource) => ({
            ...resource,
            isOwner:
                resource.user?.toString() === req.user.id.toString()
        }));

        return res.status(200).json(resourcesWithOwnership);

    } catch (error) {
        return handleResourceError(res, error, 'fetch');
    }
};


// ======================================
// ADD RESOURCE
// ======================================

const addResource = async (req, res) => {
    try {
        if (!validateResourceBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid resource fields.'
            });
        }

        // Quantity must be a positive whole number
        if (
            req.body.quantity !== undefined &&
            (
                typeof req.body.quantity !== 'number' ||
                !Number.isInteger(req.body.quantity) ||
                req.body.quantity < 1
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive whole number.'
            });
        }

        const resourceData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                resourceData[field] = req.body[field];
            }
        });

        const resource = await Resource.create({
            ...resourceData,
            user: req.user.id
        });

        emitResourceChange('created', resource._id);

        return res.status(201).json({
            ...resource.toObject(),
            isOwner: true
        });

    } catch (error) {
        return handleResourceError(res, error, 'create');
    }
};


// ======================================
// UPDATE OWNER'S RESOURCE
// ======================================

const updateResource = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid resource ID.'
            });
        }

        if (!validateResourceBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid resource fields.'
            });
        }

        if (
            req.body.quantity !== undefined &&
            (
                typeof req.body.quantity !== 'number' ||
                !Number.isInteger(req.body.quantity) ||
                req.body.quantity < 1
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a positive whole number.'
            });
        }

        // Find only the resource owned by this user
        const resource = await Resource.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!resource) {
            return res.status(404).json({
                message: 'Resource not found'
            });
        }

        // Update permitted fields only
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                resource[field] = req.body[field];
            }
        });

        // Run complete document validation
        await resource.save();

        emitResourceChange('updated', resource._id);

        return res.status(200).json({
            ...resource.toObject(),
            isOwner: true
        });

    } catch (error) {
        return handleResourceError(res, error, 'update');
    }
};


// ======================================
// DELETE OWNER'S RESOURCE
// ======================================

const deleteResource = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid resource ID.'
            });
        }

        const resource = await Resource.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!resource) {
            return res.status(404).json({
                message: 'Resource not found'
            });
        }

        emitResourceChange('deleted', resource._id);

        return res.status(200).json({
            message: 'Resource deleted successfully'
        });

    } catch (error) {
        return handleResourceError(res, error, 'delete');
    }
};


module.exports = {
    getResources,
    addResource,
    updateResource,
    deleteResource
};
