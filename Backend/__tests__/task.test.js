
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const Task = require('../models/Task');
const { getIO } = require('../config/socket');

jest.mock('../models/Task');

jest.mock('../config/socket', () => ({
    getIO: jest.fn()
}));

jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop Task API Tests', () => {
    let mockEmit;

    const validTaskId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        jest.clearAllMocks();

        mockEmit = jest.fn();

        getIO.mockReturnValue({
            to: jest.fn().mockReturnValue({
                emit: mockEmit
            })
        });
    });

    // Test 1: Fetch tasks
    test('GET should return logged-in user tasks', async () => {
        Task.find.mockResolvedValue([
            {
                _id: validTaskId,
                taskName: 'Complete project',
                user: 'user123'
            }
        ]);

        const response = await request(app)
            .get('/api/tasks');

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);

        expect(Task.find).toHaveBeenCalledWith({
            user: 'user123'
        });
    });

    // Test 2: Add task
    test('POST should create a new task', async () => {
        Task.create.mockResolvedValue({
            _id: validTaskId,
            taskName: 'Complete project',
            description: 'Finish LifeLoop',
            completed: false,
            user: 'user123'
        });

        const response = await request(app)
            .post('/api/tasks')
            .send({
                taskName: 'Complete project',
                description: 'Finish LifeLoop',
                completed: false
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.taskName).toBe('Complete project');

        expect(Task.create).toHaveBeenCalledWith(
            expect.objectContaining({
                taskName: 'Complete project',
                user: 'user123'
            })
        );

        expect(mockEmit).toHaveBeenCalledWith(
            'task:changed',
            { action: 'created' }
        );
    });

    // Test 3: Reject unauthorized fields
    test('POST should reject fields that are not permitted', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                taskName: 'Complete project',
                user: 'anotherUser'
            });

        expect(response.statusCode).toBe(400);
        expect(Task.create).not.toHaveBeenCalled();
    });

    // Test 4: Reject invalid completed value
    test('POST should reject a non-boolean completed value', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                taskName: 'Complete project',
                completed: 'yes'
            });

        expect(response.statusCode).toBe(400);
        expect(Task.create).not.toHaveBeenCalled();
    });

    // Test 5: Update task
    test('PUT should update an existing task', async () => {
        const mockTask = {
            _id: validTaskId,
            taskName: 'Old task',
            completed: false,
            save: jest.fn().mockResolvedValue(true)
        };

        Task.findOne.mockResolvedValue(mockTask);

        const response = await request(app)
            .put(`/api/tasks/${validTaskId}`)
            .send({
                taskName: 'Updated task'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.taskName).toBe('Updated task');

        expect(Task.findOne).toHaveBeenCalledWith({
            _id: validTaskId,
            user: 'user123'
        });

        expect(mockTask.save).toHaveBeenCalled();

        expect(mockEmit).toHaveBeenCalledWith(
            'task:changed',
            { action: 'updated' }
        );
    });

    // Test 6: Complete task
    test('PUT should mark a task as completed', async () => {
        const mockTask = {
            _id: validTaskId,
            taskName: 'Complete project',
            completed: false,
            save: jest.fn().mockResolvedValue(true)
        };

        Task.findOne.mockResolvedValue(mockTask);

        const response = await request(app)
            .put(`/api/tasks/${validTaskId}`)
            .send({
                completed: true
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.completed).toBe(true);
        expect(mockTask.save).toHaveBeenCalled();
    });

    // Test 7: Update task not found
    test('PUT should return 404 when task is not found', async () => {
        Task.findOne.mockResolvedValue(null);

        const response = await request(app)
            .put(`/api/tasks/${validTaskId}`)
            .send({
                taskName: 'Updated task'
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Task not found');
        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 8: Reject invalid task ID during update
    test('PUT should reject an invalid task ID', async () => {
        const response = await request(app)
            .put('/api/tasks/invalid123')
            .send({
                taskName: 'Updated task'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid task ID.');
        expect(Task.findOne).not.toHaveBeenCalled();
    });

    // Test 9: Delete task
    test('DELETE should delete an existing task', async () => {
        Task.findOneAndDelete.mockResolvedValue({
            _id: validTaskId,
            taskName: 'Complete project'
        });

        const response = await request(app)
            .delete(`/api/tasks/${validTaskId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.message)
            .toBe('Task deleted successfully');

        expect(Task.findOneAndDelete).toHaveBeenCalledWith({
            _id: validTaskId,
            user: 'user123'
        });

        expect(mockEmit).toHaveBeenCalledWith(
            'task:changed',
            { action: 'deleted' }
        );
    });

    // Test 10: Delete task not found
    test('DELETE should return 404 when task is not found', async () => {
        Task.findOneAndDelete.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/tasks/${validTaskId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Task not found');
        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 11: Reject invalid task ID during deletion
    test('DELETE should reject an invalid task ID', async () => {
        const response = await request(app)
            .delete('/api/tasks/invalid123');

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid task ID.');
        expect(Task.findOneAndDelete).not.toHaveBeenCalled();
    });
});
