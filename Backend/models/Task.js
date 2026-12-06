
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    taskName: {
        type: String,
        required: [true, 'Task name is required'],
        trim: true,
        minlength: [2, 'Task name must contain at least 2 characters'],
        maxlength: [100, 'Task name cannot exceed 100 characters']
    },

    description: {
        type: String,
        default: '',
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },

    dueDate: {
        type: Date,
        default: null
    },

    completed: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);
