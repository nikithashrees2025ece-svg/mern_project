
const Profile = require('../models/Profile');

// Get the logged-in user's profile
const getProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({
            user: req.user.id
        });

        res.status(200).json(profile || {});
    } catch (error) {
        res.status(500).json({
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

// Create or update the logged-in user's profile
const saveProfile = async (req, res) => {
    try {
        const { name, email, phone, location } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            });
        }

        const profile = await Profile.findOneAndUpdate(
            { user: req.user.id },
            {
                name,
                email,
                phone: phone || '',
                location: location || '',
                user: req.user.id
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json(profile);
    } catch (error) {
        res.status(500).json({
            message: 'Error saving profile',
            error: error.message
        });
    }
};

module.exports = {
    getProfile,
    saveProfile
};
