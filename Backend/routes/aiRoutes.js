const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const { askAI } = require('../controllers/aiController');

// Only logged-in users can access AI
router.post('/chat', protect, askAI);

module.exports = router;