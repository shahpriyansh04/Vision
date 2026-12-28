require('dotenv').config();
require('express-async-errors');
const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');

const { corsOrigin } = require('./utils/config');
const { serverProviders } = require('./utils/providers');
const { findRelated } = require('./controllers/searchController');
const authRouter = require('./routes/auth');
const screenshotRoutes = require('./routes/screenshotRoutes');
const connectDB = require('./db/connect');

// error handler
const notFoundMiddleware = require('./middleware/not-found');
const errorHandlerMiddleware = require('./middleware/error-handler');

const app = express();

// middleware
app.use(cors({
  origin: corsOrigin,
  allowedHeaders: ['Content-Type', 'Authorization', 'x-gemini-key', 'x-youtube-key', 'x-google-search-key', 'x-google-cse-id'],
}));
// Captured frames are sent as base64, which is larger than the default limit.
app.use('/api/screenshots', express.json({ limit: '8mb' }), screenshotRoutes);
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Vision API');
});

// Also tells the settings screen which features have a server key. Never the keys themselves.
app.get('/health', (req, res) => {
  const database = mongoose.connection.readyState === 1;
  res.status(database ? 200 : 503).json({
    status: database ? 'ok' : 'database unavailable',
    providers: serverProviders(),
  });
});

app.use('/api/auth', authRouter);

// Related videos and articles for the lecture's keywords
app.get('/search', findRelated);

// error handling middleware
app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

const port = process.env.PORT || 8000;

const start = async () => {
  await connectDB();
  app.listen(port, '0.0.0.0', () => console.log(`Server is listening on port ${port}...`));
};

start();
