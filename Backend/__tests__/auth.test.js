
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = require('../app');
const User = require('../models/User');

jest.mock('../models/User');

describe('LifeLoop Authentication API Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_SECRET = 'test-secret-key';
    });

    // Test 1: Signup with missing fields
    test('Signup should reject missing required fields', async () => {
        const response = await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Test User'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe('Please fill in all required fields.');
    });

    // Test 2: Signup with invalid email
    test('Signup should reject invalid email', async () => {
        const response = await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Test User',
                email: 'invalid-email',
                phone: '9876543210',
                password: 'password123'
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message)
            .toBe('Please enter a valid email address.');
    });

    // Test 3: Signup with duplicate email
    test('Signup should reject duplicate email', async () => {
        User.findOne.mockResolvedValue({
            email: 'test@example.com'
        });

        const response = await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                phone: '9876543210',
                password: 'password123'
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message)
            .toBe('An account with this email already exists.');
    });

    // Test 4: Successful signup
    test('Signup should create a new account', async () => {
        User.findOne.mockResolvedValue(null);

        User.create.mockResolvedValue({
            _id: 'user123',
            name: 'Test User',
            email: 'test@example.com',
            phone: '9876543210'
        });

        const response = await request(app)
            .post('/api/auth/signup')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                phone: '9876543210',
                password: 'password123'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message)
            .toBe('Account created successfully!');

        expect(User.create).toHaveBeenCalled();
    });

    // Test 5: Login with invalid credentials
    test('Login should reject invalid credentials', async () => {
        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue(null)
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'unknown@example.com',
                password: 'password123'
            });

        expect(response.statusCode).toBe(401);
        expect(response.body.message)
            .toBe('Invalid email or password.');
    });

    // Test 6: Successful login
    test('Login should return JWT token', async () => {
        const hashedPassword = await bcrypt.hash('password123', 4);

        User.findOne.mockReturnValue({
            select: jest.fn().mockResolvedValue({
                _id: 'user123',
                name: 'Test User',
                email: 'test@example.com',
                phone: '9876543210',
                password: hashedPassword
            })
        });

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123'
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe('Login successful!');
        expect(response.body.token).toBeDefined();

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.id).toBe('user123');
    });

});
