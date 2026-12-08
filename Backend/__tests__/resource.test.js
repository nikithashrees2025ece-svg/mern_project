
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const Resource = require('../models/Resource');
const { getIO } = require('../config/socket');

jest.mock('../models/Resource');

jest.mock('../config/socket', () => ({
    getIO: jest.fn()
}));

jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop Resource API Tests', () => {
    let mockEmit;

    const validResourceId = new mongoose.Types.ObjectId().toString();

    beforeEach(() => {
        jest.clearAllMocks();

        mockEmit = jest.fn();

        getIO.mockReturnValue({
            emit: mockEmit
        });
    });

    // Test 1: Fetch community resources
    test('GET should return all community resources with ownership', async () => {
        const resources = [
            {
                _id: validResourceId,
                name: 'Programming Book',
                user: 'user123'
            },
            {
                _id: new mongoose.Types.ObjectId().toString(),
                name: 'Old Laptop',
                user: 'user456'
            }
        ];

        Resource.find.mockReturnValue({
            lean: jest.fn().mockResolvedValue(resources)
        });

        const response = await request(app)
            .get('/api/resources');

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(2);

        expect(response.body[0].isOwner).toBe(true);
        expect(response.body[1].isOwner).toBe(false);

        expect(Resource.find).toHaveBeenCalledWith();
    });

    // Test 2: Add resource
    test('POST should create a resource for logged-in user', async () => {
        const createdResource = {
            _id: validResourceId,
            name: 'Programming Book',
            category: 'Books',
            description: 'A useful programming book',
            quantity: 2,
            user: 'user123',

            toObject() {
                return {
                    _id: this._id,
                    name: this.name,
                    category: this.category,
                    description: this.description,
                    quantity: this.quantity,
                    user: this.user
                };
            }
        };

        Resource.create.mockResolvedValue(createdResource);

        const response = await request(app)
            .post('/api/resources')
            .send({
                name: 'Programming Book',
                category: 'Books',
                description: 'A useful programming book',
                quantity: 2
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe('Programming Book');
        expect(response.body.isOwner).toBe(true);

        expect(Resource.create).toHaveBeenCalledWith(
            expect.objectContaining({
                name: 'Programming Book',
                user: 'user123'
            })
        );

        expect(mockEmit).toHaveBeenCalledWith(
            'resource:changed',
            {
                action: 'created',
                resourceId: validResourceId
            }
        );
    });

    // Test 3: Reject unauthorized fields
    test('POST should reject fields that are not permitted', async () => {
        const response = await request(app)
            .post('/api/resources')
            .send({
                name: 'Programming Book',
                category: 'Books',
                description: 'A useful programming book',
                quantity: 2,
                user: 'anotherUser'
            });

        expect(response.statusCode).toBe(400);
        expect(Resource.create).not.toHaveBeenCalled();
    });

    // Test 4: Reject invalid quantity
    test('POST should reject a non-integer quantity', async () => {
        const response = await request(app)
            .post('/api/resources')
            .send({
                name: 'Programming Book',
                category: 'Books',
                description: 'A useful programming book',
                quantity: 1.5
            });

        expect(response.statusCode).toBe(400);
        expect(Resource.create).not.toHaveBeenCalled();
    });

    // Test 5: Update resource
    test("PUT should update the owner's resource", async () => {
        const mockResource = {
            _id: validResourceId,
            name: 'Programming Book',
            category: 'Books',
            description: 'A useful programming book',
            quantity: 2,

            save: jest.fn().mockResolvedValue(true),

            toObject() {
                return {
                    _id: this._id,
                    name: this.name,
                    category: this.category,
                    description: this.description,
                    quantity: this.quantity
                };
            }
        };

        Resource.findOne.mockResolvedValue(mockResource);

        const response = await request(app)
            .put(`/api/resources/${validResourceId}`)
            .send({
                name: 'Updated Book',
                category: 'Books'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.name).toBe('Updated Book');
        expect(response.body.isOwner).toBe(true);

        expect(Resource.findOne).toHaveBeenCalledWith({
            _id: validResourceId,
            user: 'user123'
        });

        expect(mockResource.save).toHaveBeenCalled();

        expect(mockEmit).toHaveBeenCalledWith(
            'resource:changed',
            {
                action: 'updated',
                resourceId: validResourceId
            }
        );
    });

    // Test 6: Reject updating another user's resource
    test("PUT should reject updating another user's resource", async () => {
        Resource.findOne.mockResolvedValue(null);

        const response = await request(app)
            .put(`/api/resources/${validResourceId}`)
            .send({
                name: 'Modified Resource'
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Resource not found');

        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 7: Reject invalid resource ID during update
    test('PUT should reject an invalid resource ID', async () => {
        const response = await request(app)
            .put('/api/resources/invalid123')
            .send({
                name: 'Updated Book'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid resource ID.');
        expect(Resource.findOne).not.toHaveBeenCalled();
    });

    // Test 8: Delete resource
    test('DELETE should delete the owner resource', async () => {
        Resource.findOneAndDelete.mockResolvedValue({
            _id: validResourceId,
            user: 'user123'
        });

        const response = await request(app)
            .delete(`/api/resources/${validResourceId}`);

        expect(response.statusCode).toBe(200);

        expect(response.body.message)
            .toBe('Resource deleted successfully');

        expect(Resource.findOneAndDelete).toHaveBeenCalledWith({
            _id: validResourceId,
            user: 'user123'
        });

        expect(mockEmit).toHaveBeenCalledWith(
            'resource:changed',
            {
                action: 'deleted',
                resourceId: validResourceId
            }
        );
    });

    // Test 9: Reject deleting another user's resource
    test("DELETE should reject deleting another user's resource", async () => {
        Resource.findOneAndDelete.mockResolvedValue(null);

        const response = await request(app)
            .delete(`/api/resources/${validResourceId}`);

        expect(response.statusCode).toBe(404);
        expect(response.body.message).toBe('Resource not found');

        expect(mockEmit).not.toHaveBeenCalled();
    });

    // Test 10: Reject invalid resource ID during deletion
    test('DELETE should reject an invalid resource ID', async () => {
        const response = await request(app)
            .delete('/api/resources/invalid123');

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid resource ID.');
        expect(Resource.findOneAndDelete).not.toHaveBeenCalled();
    });
});
