
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

// ==============================
// USER SIGNUP
// ==============================

const signup = async (req, res) => {
    try {
        // Validate request body
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                message: 'Invalid request body.'
            });
        }

        const { name, email, phone, password } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: 'Please fill in all required fields.'
            });
        }

        // Validate input types
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof phone !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'Invalid input format.'
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        // Validate name
        if (cleanName.length < 3 || cleanName.length > 60) {
            return res.status(400).json({
                message: 'Name must contain 3 to 60 characters.'
            });
        }

        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            !emailRegex.test(cleanEmail) ||
            cleanEmail.length > 150
        ) {
            return res.status(400).json({
                message: 'Please enter a valid email address.'
            });
        }

        // Validate phone
        if (!/^[0-9]{10}$/.test(cleanPhone)) {
            return res.status(400).json({
                message: 'Phone number must contain exactly 10 digits.'
            });
        }

        // Validate password
        if (
            password.trim().length === 0 ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters and cannot exceed 72 UTF-8 bytes.'
            });
        }

        // Check duplicate email
        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'An account with this email already exists.'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            password: hashedPassword
        });

        return res.status(201).json({
            message: 'Account created successfully!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {

        // Handle duplicate email race condition
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'An account with this email already exists.'
            });
        }

        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Please check the signup details and try again.'
            });
        }

        logger.error('Signup Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            message: 'Signup failed. Please try again.'
        });
    }
};


// ==============================
// USER LOGIN
// ==============================

const login = async (req, res) => {
    try {
        // Validate request body
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                message: 'Invalid request body.'
            });
        }

        const { email, password } = req.body;

        // Validate required fields
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Please enter email and password.'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Find user and explicitly include password
        const user = await User.findOne({
            email: cleanEmail
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password.'
            });
        }

        // Check JWT configuration
        if (!process.env.JWT_SECRET) {
            logger.error('JWT_SECRET is not configured.');

            return res.status(500).json({
                message: 'Server authentication configuration error.'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d',
                algorithm: 'HS256'
            }
        );

        return res.status(200).json({
            message: 'Login successful!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {

        logger.error('Login Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            message: 'Login failed. Please try again.'
        });
    }
};


module.exports = {
    signup,
    login
};
