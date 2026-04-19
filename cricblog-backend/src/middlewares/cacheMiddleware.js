const redis = require('../config/redis');
const logger = require('../utils/logger');

const cache = (ttl = 3600) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    // Skip caching in development if disabled or if redis is not ready
    if (process.env.NODE_ENV === 'development' && process.env.DISABLE_CACHE === 'true') {
      return next();
    }

    const key = `cache:${req.originalUrl || req.url}`;

    try {
      const cachedResponse = await redis.get(key);
      if (cachedResponse) {
        return res.status(200).json(JSON.parse(cachedResponse));
      }

      // Intercept the res.json to store the response
      const originalJson = res.json;
      res.json = function (body) {
        redis.set(key, JSON.stringify(body), 'EX', ttl).catch(err => {
          logger.error(`Redis set error for key ${key}: ${err.message}`);
        });
        return originalJson.call(this, body);
      };

      next();
    } catch (err) {
      logger.error(`Cache middleware error: ${err.message}`);
      next();
    }
  };
};

const clearCache = async (pattern = 'cache:*') => {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (err) {
    logger.error(`Error clearing cache: ${err.message}`);
  }
};

module.exports = { cache, clearCache };
