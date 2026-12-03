
const express = require('express');

const router = express.Router();
const protect = require('../middleware/authMiddleware');

router.use(protect);

const {
    getProfile,
    saveProfile
} = require('../controllers/profileController');

// Get saved profile
router.get('/', getProfile);

// Create or update profile
router.put('/', saveProfile);

module.exports = router;
