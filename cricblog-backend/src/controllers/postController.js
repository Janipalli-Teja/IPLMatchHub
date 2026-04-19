const Post = require('../models/Post');
const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

/**
 * Get all posts with pagination
 */
const getPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const query = { status: 'published' }; // Only show published posts to public

    // Filters
    if (req.query.category) {
      query.category = req.query.category;
    }

    if (req.query.team) {
      query.tags = { $regex: new RegExp(req.query.team, 'i') };
    }

    // Search
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const postsQuery = Post.find(query)
      .select('-content') // exclude heavy content from list view
      .skip(skip)
      .limit(limit);

    // If searching using $text, sort by text score, else by createdAt
    if (req.query.search) {
      postsQuery.sort({ score: { $meta: 'textScore' } });
    } else {
      postsQuery.sort({ createdAt: -1 });
    }

    const posts = await postsQuery;
    const total = await Post.countDocuments(query);

    return res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: posts
    });
  } catch (error) {
    logger.error(`Error fetching posts: ${error.message}`);
    return next(new AppError('Server error while fetching posts', 500));
  }
};

/**
 * Get single post by slug
 */
const getPostBySlug = async (req, res, next) => {
  const { slug } = req.params;
  
  try {
    const post = await Post.findOne({ slug });

    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    return res.status(200).json({ success: true, data: post });
  } catch (error) {
    logger.error(`Error fetching post by slug ${slug}: ${error.message}`);
    return next(new AppError('Server error while fetching post details', 500));
  }
};

module.exports = {
  getPosts,
  getPostBySlug,
};
