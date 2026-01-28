const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const habitRoutes = require('./src/routes/habitRoutes');
const goalRoutes = require('./src/routes/goalRoutes');
const statsRoutes = require('./src/routes/statsRoutes');
const notificationRoutes = require('./src/routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activities', require('./src/routes/activityRoutes'));

// Basic Route
app.get('/', (req, res) => {
    res.send('Habit Management API is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
