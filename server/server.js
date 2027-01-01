const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const taskRoutes = require('./routes/taskRoutes');

const app = express();

// CORS for local development and the deployed React frontend
app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'https://frigga-task-manager.vercel.app',
    ],
  }),
);

// Parse JSON request bodies
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.send('Task Manager API');
});

// Task routes
app.use('/api/tasks', taskRoutes);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start the server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
