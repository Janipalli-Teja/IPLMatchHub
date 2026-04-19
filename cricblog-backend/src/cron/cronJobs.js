const cron = require('node-cron');
const { contentQueue } = require('../queues/contentQueue');
const cricApiService = require('../services/cricApiService');
const logger = require('../utils/logger');

/**
 * Initialize cron jobs for distributed queues
 */
const initCronJobs = () => {
  // Run every hour to check for new upcoming matches
  cron.schedule('0 * * * *', async () => {
    logger.info('Cron Job triggered: Checking for upcoming matches...');
    
    try {
      const matches = await cricApiService.getUpcomingMatches();
      
      if (!matches || matches.length === 0) {
        logger.info('No upcoming matches found to schedule.');
        return;
      }
      
      for (const match of matches) {
        // We add job to queue with unique ID based on match ID to avoid duplicate queuing
        await contentQueue.add('generate-content', match, {
          jobId: `match-${match.id}`,
          delay: 5000 // A logical delay
        });
        logger.info(`Scheduled match ${match.team1} vs ${match.team2} - ID: ${match.id} via Queue.`);
      }

    } catch (err) {
      logger.error(`Error in Cron check sync: ${err.message}`);
    }
  });

  logger.info('Queue Coordinator Cron initialized successfully. Checking matches hourly.');
};

module.exports = {
  initCronJobs,
};
