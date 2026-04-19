require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI,
  env: process.env.NODE_ENV || 'development',
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  cricApiKey: process.env.CRIC_API_KEY || 'demo-key',
  cricApiBaseUrl: process.env.CRIC_API_BASE_URL || 'https://api.cricapi.com/v1',
  grokApiKey: process.env.GROK_API_KEY,
  adminJwtSecret: process.env.ADMIN_JWT_SECRET || 'super-secret-admin-key-which-should-be-long-enough'
};
