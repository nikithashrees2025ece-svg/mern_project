
const Profile = require('../models/Profile');
const logger = require('../config/logger');

const allowedFields = ['name', 'email', 'phone', 'location'];

// Get the logged-in user's profile
const getProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({
            user: req.user.id
        });

        return res.status(200).json(profile || {});

    } catch (error) {
        logger.error('Profile Fetch Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch profile. Please try again.'
        });
    }
};

// Create or update the logged-in user's profile
const saveProfile = async (req, res) => {
    try {
        if (
            !req.body ||
            typeof req.body !== 'object' ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid profile data.'
            });
        }

        const fields = Object.keys(req.body);

        if (
            fields.length === 0 ||
            !fields.every((field) => allowedFields.includes(field))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid profile fields.'
            });
        }

        const { name, email, phone, location } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof email !== 'string' ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required.'
            });
        }

        if (
            phone !== undefined &&
            typeof phone !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Phone number must be a string.'
            });
        }

        if (
            location !== undefined &&
            typeof location !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Location must be a string.'
            });
        }

        const profile = await Profile.findOneAndUpdate(
            { user: req.user.id },
            {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                phone: phone === undefined ? '' : phone.trim(),
                location: location === undefined ? '' : location.trim(),
                user: req.user.id
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json(profile);

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Profile already exists.'
            });
        }

        logger.error('Profile Save Error:', {
            message: error.message,
            stack: error.stack
        });

        return res.status(500).json({
            success: false,
            message: 'Unable to save profile. Please try again.'
        });
    }
};

module.exports = {
    getProfile,
    saveProfile
};
