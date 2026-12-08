
const request = require('supertest');

const app = require('../app');
const Profile = require('../models/Profile');

jest.mock('../models/Profile');

jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop Profile API Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Test 1: Get existing profile
    test('GET should return the logged-in user profile', async () => {
        const profile = {
            _id: 'profile123',
            user: 'user123',
            name: 'Nikitha',
            email: 'nikitha@example.com',
            phone: '9876543210',
            location: 'Chennai'
        };

        Profile.findOne.mockResolvedValue(profile);

        const response = await request(app)
            .get('/api/profile');

        expect(response.statusCode).toBe(200);
        expect(response.body.name).toBe('Nikitha');
        expect(response.body.email).toBe('nikitha@example.com');

        expect(Profile.findOne).toHaveBeenCalledWith({
            user: 'user123'
        });
    });

    // Test 2: Return empty object when profile does not exist
    test('GET should return an empty object when profile does not exist', async () => {
        Profile.findOne.mockResolvedValue(null);

        const response = await request(app)
            .get('/api/profile');

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({});
    });

    // Test 3: Handle profile fetching error
    test('GET should return generic error when profile fetching fails', async () => {
        Profile.findOne.mockRejectedValue(
            new Error('Database error')
        );

        const response = await request(app)
            .get('/api/profile');

        expect(response.statusCode).toBe(500);
        expect(response.body.message)
            .toBe('Unable to fetch profile. Please try again.');
        expect(response.body.error).toBeUndefined();
    });

    // Test 4: Save profile successfully
    test('PUT should create or update the user profile', async () => {
        const savedProfile = {
            _id: 'profile123',
            user: 'user123',
            name: 'Nikitha',
            email: 'nikitha@example.com',
            phone: '9876543210',
            location: 'Chennai'
        };

        Profile.findOneAndUpdate.mockResolvedValue(savedProfile);

        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'NIKITHA@EXAMPLE.COM',
                phone: '9876543210',
                location: 'Chennai'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.name).toBe('Nikitha');

        expect(Profile.findOneAndUpdate).toHaveBeenCalledWith(
            { user: 'user123' },
            {
                name: 'Nikitha',
                email: 'nikitha@example.com',
                phone: '9876543210',
                location: 'Chennai',
                user: 'user123'
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );
    });

    // Test 5: Reject missing name
    test('PUT should reject profile without name', async () => {
        const response = await request(app)
            .put('/api/profile')
            .send({
                email: 'nikitha@example.com'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe('Name and email are required.');

        expect(Profile.findOneAndUpdate).not.toHaveBeenCalled();
    });

    // Test 6: Reject missing email
    test('PUT should reject profile without email', async () => {
        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe('Name and email are required.');

        expect(Profile.findOneAndUpdate).not.toHaveBeenCalled();
    });

    // Test 7: Reject unexpected fields
    test('PUT should reject fields that are not permitted', async () => {
        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'nikitha@example.com',
                user: 'anotherUser'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid profile fields.');

        expect(Profile.findOneAndUpdate).not.toHaveBeenCalled();
    });

    // Test 8: Reject invalid phone type
    test('PUT should reject a non-string phone number', async () => {
        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'nikitha@example.com',
                phone: 9876543210
            });

        expect(response.statusCode).toBe(400);
        expect(Profile.findOneAndUpdate).not.toHaveBeenCalled();
    });

    // Test 9: Handle Mongoose validation error
    test('PUT should return 400 for Mongoose validation errors', async () => {
        const validationError = new Error('Invalid phone number');
        validationError.name = 'ValidationError';

        Profile.findOneAndUpdate.mockRejectedValue(validationError);

        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'nikitha@example.com'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe('Invalid phone number');
    });

    // Test 10: Handle duplicate profile
    test('PUT should return 409 for duplicate profile records', async () => {
        const duplicateError = new Error('Duplicate record');
        duplicateError.code = 11000;

        Profile.findOneAndUpdate.mockRejectedValue(duplicateError);

        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'nikitha@example.com'
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe('Profile already exists.');
    });

    // Test 11: Handle unexpected database error
    test('PUT should return a generic error when profile saving fails', async () => {
        Profile.findOneAndUpdate.mockRejectedValue(
            new Error('Database error')
        );

        const response = await request(app)
            .put('/api/profile')
            .send({
                name: 'Nikitha',
                email: 'nikitha@example.com'
            });

        expect(response.statusCode).toBe(500);
        expect(response.body.message)
            .toBe('Unable to save profile. Please try again.');
        expect(response.body.error).toBeUndefined();
    });

});
