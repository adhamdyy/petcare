require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const { initDb } = require('./database/db');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const petRoutes = require('./routes/petRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const recordRoutes = require('./routes/recordRoutes');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and set a long random value.');
  process.exit(1);
}

const app = express();

// Railway (like most hosts) puts a proxy in front of the app. This makes req.ip the real
// visitor's IP address, which the rate limiter and the login log both use.
app.set('trust proxy', 1);

// Only the frontend origin in CLIENT_ORIGIN may call the API from a browser.
// If it is not set, cross-origin browser requests are not allowed at all.
app.use(cors({ origin: process.env.CLIENT_ORIGIN || false, credentials: true }));

app.use(express.json());

// The frontend (HTML, CSS and JavaScript in the public folder) is served by this same
// server, so the browser and the API share one origin and cookies work without CORS.
app.use(express.static(path.join(__dirname, 'public')));

// Each IP address can make at most 200 API requests every 15 minutes.
// It is placed after express.static so loading pages, CSS and JS does not count.
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200 }));

app.get('/health', (req, res) => {
  res.json({ message: 'Pet Care Backend is running' });
});

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/pets', petRoutes);
app.use('/appointments', appointmentRoutes);
app.use('/records', recordRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const port = process.env.PORT || 3000;

initDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Could not set up the database:', err);
    process.exit(1);
  });
