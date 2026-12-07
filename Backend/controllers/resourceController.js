
const Resource = require('../models/Resource');
const { getIO } = require('../config/socket');

// Get all community resources and identify their owners
const getResources = async (req, res) => {
    try {
        const resources = await Resource.find().lean();

        const resourcesWithOwnership = resources.map((resource) => {
            const isOwner =
                resource.user?.toString() === req.user.id.toString();

            return {
                ...resource,
                isOwner
            };
        });

        res.status(200).json(resourcesWithOwnership);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a resource for the logged-in user
const addResource = async (req, res) => {
    try {
        const resource = await Resource.create({
            ...req.body,
            user: req.user.id
        });

        // Notify all connected users that a resource was added
        getIO().emit('resource:changed', {
            action: 'created',
            resourceId: resource._id.toString()
        });

        res.status(201).json({
            ...resource.toObject(),
            isOwner: true
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update only the logged-in user's resource
const updateResource = async (req, res) => {
    try {
        const {
            name,
            category,
            description,
            quantity,
            location,
            contact,
            status
        } = req.body;

        const resource = await Resource.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                name,
                category,
                description,
                quantity,
                location,
                contact,
                status
            },
            { new: true, runValidators: true }
        );

        if (!resource) {
            return res.status(404).json({
                message: 'Resource not found'
            });
        }

        // Notify all connected users that a resource was updated
        getIO().emit('resource:changed', {
            action: 'updated',
            resourceId: resource._id.toString()
        });

        res.status(200).json({
            ...resource.toObject(),
            isOwner: true
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete only the logged-in user's resource
const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!resource) {
            return res.status(404).json({
                message: 'Resource not found'
            });
        }

        // Notify all connected users that a resource was deleted
        getIO().emit('resource:changed', {
            action: 'deleted',
            resourceId: resource._id.toString()
        });

        res.status(200).json({
            message: 'Resource deleted successfully'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getResources,
    addResource,
    updateResource,
    deleteResource
};
