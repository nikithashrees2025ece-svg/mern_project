
const mongoose = require('mongoose');
const Task = require('../models/Task');
const { getIO } = require('../config/socket');
const logger = require('../config/logger');

// Only these fields can be created or updated
const allowedFields = [
    'taskName',
    'description',
    'dueDate',
    'completed'
];

// Validate request body
const validateTaskBody = (body) => {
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

// Safely emit real-time updates
const emitTaskChange = (userId, action) => {
    try {
        getIO()
            .to(userId.toString())
            .emit('task:changed', { action });
    } catch (error) {
        logger.error('Task Socket Error:', {
            message: error.message
        });
    }
};

// Handle database errors
const handleTaskError = (res, error, operation) => {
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
            message: 'A duplicate task record already exists.'
        });
    }

    logger.error(`Task ${operation} Error:`, {
        message: error.message,
        stack: error.stack
    });

    return res.status(500).json({
        success: false,
        message: `Unable to ${operation} task. Please try again.`
    });
};


// ======================================
// GET TASKS
// ======================================

const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user.id
        });

        return res.status(200).json(tasks);

    } catch (error) {
        return handleTaskError(res, error, 'fetch');
    }
};


// ======================================
// ADD TASK
// ======================================

const addTask = async (req, res) => {
    try {
        if (!validateTaskBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task fields.'
            });
        }

        // Validate completed field
        if (
            req.body.completed !== undefined &&
            typeof req.body.completed !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Completed must be a boolean value.'
            });
        }

        // Build task using permitted fields only
        const taskData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                taskData[field] = req.body[field];
            }
        });

        const task = await Task.create({
            ...taskData,
            user: req.user.id
        });

        emitTaskChange(req.user.id, 'created');

        return res.status(201).json(task);

    } catch (error) {
        return handleTaskError(res, error, 'create');
    }
};


// ======================================
// UPDATE TASK
// ======================================

const updateTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID.'
            });
        }

        if (!validateTaskBody(req.body)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task fields.'
            });
        }

        if (
            req.body.completed !== undefined &&
            typeof req.body.completed !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Completed must be a boolean value.'
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Update permitted fields only
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                task[field] = req.body[field];
            }
        });

        await task.save();

        emitTaskChange(req.user.id, 'updated');

        return res.status(200).json(task);

    } catch (error) {
        return handleTaskError(res, error, 'update');
    }
};


// ======================================
// DELETE TASK
// ======================================

const deleteTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID.'
            });
        }

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        emitTaskChange(req.user.id, 'deleted');

        return res.status(200).json({
            message: 'Task deleted successfully'
        });

    } catch (error) {
        return handleTaskError(res, error, 'delete');
    }
};


module.exports = {
    getTasks,
    addTask,
    updateTask,
    deleteTask
};
