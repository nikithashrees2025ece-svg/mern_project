
const request = require('supertest');

const app = require('../app');

// Mock authentication middleware
jest.mock('../middleware/authMiddleware', () =>
    (req, res, next) => {
        req.user = { id: 'user123' };
        next();
    }
);

describe('LifeLoop AI API Tests', () => {

    const originalFetch = global.fetch;
    const originalApiKey = process.env.OPENROUTER_API_KEY;

    beforeEach(() => {
        jest.clearAllMocks();

        process.env.OPENROUTER_API_KEY = 'test-api-key';

        global.fetch = jest.fn();
    });

    afterAll(() => {
        global.fetch = originalFetch;

        if (originalApiKey === undefined) {
            delete process.env.OPENROUTER_API_KEY;
        } else {
            process.env.OPENROUTER_API_KEY = originalApiKey;
        }
    });

    // Test 1: Reject empty message
    test('POST should reject an empty message', async () => {
        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: '   '
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            'Please enter a message (maximum 2000 characters).'
        );

        expect(global.fetch).not.toHaveBeenCalled();
    });

    // Test 2: Reject message longer than 2000 characters
    test('POST should reject a message longer than 2000 characters', async () => {
        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'a'.repeat(2001)
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);

        expect(global.fetch).not.toHaveBeenCalled();
    });

    // Test 3: Handle missing API key
    test('POST should return 500 when API key is missing', async () => {
        delete process.env.OPENROUTER_API_KEY;

        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'How can I reduce waste?'
            });

        expect(response.statusCode).toBe(500);
        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            'AI service is not configured.'
        );

        expect(global.fetch).not.toHaveBeenCalled();
    });

    // Test 4: Successful AI response
    test('POST should return AI reply successfully', async () => {
        global.fetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: jest.fn().mockResolvedValue({
                choices: [
                    {
                        message: {
                            content: 'You can reduce waste by reusing products.'
                        }
                    }
                ]
            })
        });

        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'How can I reduce waste?'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        expect(response.body.reply).toBe(
            'You can reduce waste by reusing products.'
        );

        expect(global.fetch).toHaveBeenCalledTimes(1);

        expect(global.fetch).toHaveBeenCalledWith(
            'https://openrouter.ai/api/v1/chat/completions',
            expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    Authorization: 'Bearer test-api-key'
                })
            })
        );
    });

    // Test 5: Handle OpenRouter API error
    test('POST should handle OpenRouter API errors', async () => {
        global.fetch.mockResolvedValue({
            ok: false,
            status: 503,
            json: jest.fn().mockResolvedValue({
                error: 'Service unavailable'
            })
        });

        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'How can I reduce waste?'
            });

        expect(response.statusCode).toBe(503);
        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            'The AI service could not process your request.'
        );
    });

    // Test 6: Handle empty AI response
    test('POST should handle an empty AI response', async () => {
        global.fetch.mockResolvedValue({
            ok: true,
            status: 200,
            json: jest.fn().mockResolvedValue({
                choices: []
            })
        });

        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'How can I reduce waste?'
            });

        expect(response.statusCode).toBe(502);
        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            'The AI service returned an empty response.'
        );
    });

    // Test 7: Handle network error
    test('POST should handle network errors', async () => {
        global.fetch.mockRejectedValue(
            new Error('Network error')
        );

        const response = await request(app)
            .post('/api/ai/chat')
            .send({
                message: 'How can I reduce waste?'
            });

        expect(response.statusCode).toBe(500);
        expect(response.body.success).toBe(false);

        expect(response.body.message).toBe(
            'Unable to connect to the AI service. Please try again.'
        );
    });

});
