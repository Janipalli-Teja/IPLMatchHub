const { Queue } = require('bullmq');
const redis = require('../config/redis');

// Create a queue for content generation
const contentQueue = new Queue('content-generation', { 
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  }
});

module.exports = {
  contentQueue
};
