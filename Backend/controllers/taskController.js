
const Task = require('../models/Task');
const { getIO } = require('../config/socket');

// Get tasks belonging to the logged-in user
const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id });
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add a task for the logged-in user
const addTask = async (req, res) => {
    try {
        const task = await Task.create({
            ...req.body,
            user: req.user.id
        });

        getIO().to(req.user.id.toString()).emit('task:changed', {
            action: 'created'
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update only the logged-in user's task
const updateTask = async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        getIO().to(req.user.id.toString()).emit('task:changed', {
            action: 'updated'
        });

        res.status(200).json(task);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete only the logged-in user's task
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        getIO().to(req.user.id.toString()).emit('task:changed', {
            action: 'deleted'
        });

        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getTasks,
    addTask,
    updateTask,
    deleteTask
};
