const express = require('express');
const { getPosts, getPostBySlug } = require('../controllers/postController');
const { cache } = require('../middlewares/cacheMiddleware');

const router = express.Router();

// GET /api/posts - list all posts (cache for 1 hour)
router.get('/', cache(3600), getPosts);

// GET /api/posts/:slug - get specific post (cache for 1 hour)
router.get('/:slug', cache(3600), getPostBySlug);

module.exports = router;
