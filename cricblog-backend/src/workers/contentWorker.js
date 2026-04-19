const { Worker } = require('bullmq');
const redis = require('../config/redis');
const logger = require('../utils/logger');
const contentGeneratorService = require('../services/contentGeneratorService');

const startContentWorker = () => {
  const worker = new Worker('content-generation', async job => {
    logger.info(`Starting job ${job.id} for match: ${job.data.team1} vs ${job.data.team2}`);
    
    // De-structure match details from job data
    const match = job.data;
    
    try {
      // Call our robust content generator
      await contentGeneratorService.generateContentForMatch(match);
      logger.info(`Successfully completed job ${job.id}`);
    } catch (err) {
      logger.error(`Failed job ${job.id}: ${err.message}`);
      throw err; // triggers BullMQ retry mechanism
    }
  }, { 
    connection: redis,
    concurrency: 2 // process up to 2 matches at a time
  });

  worker.on('completed', job => {
    logger.info(`Job ${job.id} has completed!`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`Job ${job.id} has failed with ${err.message}`);
  });

  logger.info('Content Worker started and listening on the queue...');
};

module.exports = { startContentWorker };
