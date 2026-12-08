
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

jest.mock('../models/Notification');

const mockEmit = jest.fn();
const mockTo = jest.fn(() => ({
    emit: mockEmit
}));

jest.mock('../config/socket', () => ({
    getIO: jest.fn()
}));

jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop Notification API Tests', () => {

    const validNotificationId =
        new mongoose.Types.ObjectId().toString();

    const mockNotification = {
        _id: validNotificationId,
        user: 'user123',
        message: 'Product expiry reminder',
        type: 'product',
        read: false,
        date: new Date()
    };

    const createFindQuery = (result = []) => ({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue(result),
        skip: jest.fn().mockReturnThis(),
        select: jest.fn().mockResolvedValue(result)
    });

    beforeEach(() => {
        jest.clearAllMocks();

        getIO.mockReturnValue({
            to: mockTo
        });

        Notification.find.mockImplementation(() =>
            createFindQuery([])
        );
    });

    // Test 1: Get notifications belonging to logged-in user
    test('GET should return only the logged-in user notifications', async () => {

        Notification.find.mockReturnValue({
            sort: jest.fn().mockReturnValue({
                limit: jest.fn().mockResolvedValue([mockNotification])
            })
        });

        const response = await request(app)
            .get('/api/notifications');

        expect(response.statusCode).toBe(200);

        expect(Notification.find).toHaveBeenCalledWith({
            user: 'user123'
        });
    });

    // Test 2: Handle GET database error
    test('GET should handle database errors safely', async () => {

        Notification.find.mockImplementation(() => {
            throw new Error('Database error');
        });

        const response = await request(app)
            .get('/api/notifications');

        expect(response.statusCode).toBe(500);

        expect(response.body.message).toBe(
            'Unable to fetch notifications. Please try again.'
        );
    });

    // Test 3: Add notification successfully
    test('POST should create a notification and emit socket event', async () => {

        Notification.create.mockResolvedValue(mockNotification);

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'Product expiry reminder',
                type: 'product'
            });

        expect(response.statusCode).toBe(201);

        expect(Notification.create).toHaveBeenCalledWith({
            user: 'user123',
            message: 'Product expiry reminder',
            type: 'product'
        });

        expect(mockTo).toHaveBeenCalledWith('user123');

        expect(mockEmit).toHaveBeenCalledWith(
            'notification:new',
            mockNotification
        );
    });

    // Test 4: Reject empty notification message
    test('POST should reject an empty message', async () => {

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: '   '
            });

        expect(response.statusCode).toBe(400);

        expect(Notification.create).not.toHaveBeenCalled();
    });

    // Test 5: Reject message exceeding 500 characters
    test('POST should reject messages exceeding 500 characters', async () => {

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'A'.repeat(501)
            });

        expect(response.statusCode).toBe(400);

        expect(Notification.create).not.toHaveBeenCalled();
    });

    // Test 6: Delete old notifications beyond latest 50
    test('POST should clean up old notifications', async () => {

        const oldNotifications = [
            { _id: 'oldNotification1' },
            { _id: 'oldNotification2' }
        ];

        Notification.create.mockResolvedValue(mockNotification);

        Notification.find.mockReturnValue({
            sort: jest.fn().mockReturnValue({
                skip: jest.fn().mockReturnValue({
                    select: jest.fn().mockResolvedValue(oldNotifications)
                })
            })
        });

        Notification.deleteMany.mockResolvedValue({
            deletedCount: 2
        });

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'New notification',
                type: 'general'
            });

        expect(response.statusCode).toBe(201);

        expect(Notification.deleteMany).toHaveBeenCalledWith({
            user: 'user123',
            _id: {
                $in: ['oldNotification1', 'oldNotification2']
            }
        });
    });

    // Test 7: Mark all notifications as read
    test('PUT should mark all user notifications as read', async () => {

        Notification.updateMany.mockResolvedValue({
            modifiedCount: 2
        });

        const response = await request(app)
            .put('/api/notifications/read-all');

        expect(response.statusCode).toBe(200);

        expect(Notification.updateMany).toHaveBeenCalledWith(
            {
                user: 'user123',
                read: false
            },
            {
                $set: { read: true }
            }
        );

        expect(mockEmit).toHaveBeenCalledWith(
            'notification:read-all'
        );
    });

    // Test 8: Handle mark-all-read database error
    test('PUT should handle database errors safely', async () => {

        Notification.updateMany.mockRejectedValue(
            new Error('Database error')
        );

        const response = await request(app)
            .put('/api/notifications/read-all');

        expect(response.statusCode).toBe(500);

        expect(response.body.message).toBe(
            'Unable to update notifications. Please try again.'
        );
    });

    // Test 9: Delete own notification
    test('DELETE should delete the logged-in user notification', async () => {

        Notification.findOneAndDelete.mockResolvedValue(
            mockNotification
        );

        const response = await request(app)
            .delete(`/api/notifications/${validNotificationId}`);

        expect(response.statusCode).toBe(200);

        expect(Notification.findOneAndDelete).toHaveBeenCalledWith({
            _id: validNotificationId,
            user: 'user123'
        });

        expect(mockEmit).toHaveBeenCalledWith(
            'notification:deleted',
            {
                id: validNotificationId
            }
        );
    });

    // Test 10: Cannot delete another user's notification
    test('DELETE should return 404 when notification does not belong to user', async () => {

        Notification.findOneAndDelete.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/notifications/${validNotificationId}`);

        expect(response.statusCode).toBe(404);

        expect(response.body.message).toBe(
            'Notification not found'
        );
    });

    // Test 11: Handle DELETE database error
    test('DELETE should handle database errors safely', async () => {

        Notification.findOneAndDelete.mockRejectedValue(
            new Error('Database error')
        );

        const response = await request(app)
            .delete(`/api/notifications/${validNotificationId}`);

        expect(response.statusCode).toBe(500);

        expect(response.body.message).toBe(
            'Unable to delete notifications. Please try again.'
        );
    });

    // Test 12: Reject unauthorized fields
    test('POST should reject unexpected fields', async () => {

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'Test notification',
                user: 'anotherUser',
                read: true
            });

        expect(response.statusCode).toBe(400);

        expect(Notification.create).not.toHaveBeenCalled();
    });

    // Test 13: Reject invalid notification type
    test('POST should reject an invalid notification type', async () => {

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'Test notification',
                type: 'invalid'
            });

        expect(response.statusCode).toBe(400);

        expect(Notification.create).not.toHaveBeenCalled();
    });

    // Test 14: Reject invalid notification ID
    test('DELETE should reject an invalid notification ID', async () => {

        const response = await request(app)
            .delete('/api/notifications/invalid-id');

        expect(response.statusCode).toBe(400);

        expect(Notification.findOneAndDelete).not.toHaveBeenCalled();
    });

    // Test 15: Socket failure should not fail notification creation
    test('POST should still succeed when Socket.IO is unavailable', async () => {

        Notification.create.mockResolvedValue(mockNotification);

        getIO.mockImplementation(() => {
            throw new Error('Socket unavailable');
        });

        const response = await request(app)
            .post('/api/notifications')
            .send({
                message: 'Test notification',
                type: 'general'
            });

        expect(response.statusCode).toBe(201);
    });

});
