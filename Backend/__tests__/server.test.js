
const request = require('supertest');
const app = require('../app');

describe('LifeLoop API Tests', () => {

    // Test 1: Health check API
    test('GET /api/health should return 200 status', async () => {
        const response = await request(app)
            .get('/api/health');

        expect(response.statusCode).toBe(200);

        expect(response.body).toEqual({
            status: 'success',
            message: 'LifeLoop API is healthy'
        });
    });

    // Test 2: Home API
    test('GET / should return server running message', async () => {
        const response = await request(app)
            .get('/');

        expect(response.statusCode).toBe(200);

        expect(response.text).toBe(
            'LifeLoop Backend Server is Running!'
        );
    });

    // Test 3: Unknown route
    test('Unknown route should return 404 status', async () => {
        const response = await request(app)
            .get('/api/unknown');

        expect(response.statusCode).toBe(404);

        expect(response.body.success).toBe(false);
    });

});
