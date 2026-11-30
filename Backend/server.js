
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const taskRoutes = require('./routes/taskRoutes');
const resourceRoutes = require('./routes/resourceRoutes');

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/products', productRoutes);
app.use('/api/tasks', taskRoutes);
// Resource Routes
app.use('/api/resources', resourceRoutes);

// Connect MongoDB
connectDB();

// Test route
app.get('/', (req, res) => {
    res.send('LifeLoop Backend Server is Running!');
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`LifeLoop Server running on port ${PORT}`);
});
