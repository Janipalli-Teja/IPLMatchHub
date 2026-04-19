require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const { initCronJobs } = require('./cron/cronJobs');
const { startContentWorker } = require('./workers/contentWorker');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  logger.error('MONGODB_URI environment variable is missing.');
  process.exit(1);
}

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    logger.info('Connected to MongoDB database successfully.');

    // Initialize schedule cron jobs
    initCronJobs();
    
    // Start BullMQ Worker
    startContentWorker();

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    logger.error(`Database connection error: ${error.message}`);
    process.exit(1);
  });
