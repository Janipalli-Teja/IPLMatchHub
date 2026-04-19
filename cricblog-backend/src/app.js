const express = require('express');
const cors = require('cors');
const postRoutes = require('./routes/postRoutes');
const adminRoutes = require('./routes/adminRoutes');
const sitemapRoutes = require('./routes/sitemapRoutes');
const globalErrorHandler = require('./middlewares/errorHandler');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

// Initialize app
const app = express();

// Global Middleware
app.use(cors());

// Set security HTTP headers
app.use(helmet());

// Limit requests from same API
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// Body parser
app.use(express.json({ limit: '10kb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Routes
app.use('/api/posts', postRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/sitemap', sitemapRoutes);

// Add healthcheck route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

app.use(globalErrorHandler);

module.exports = app;
