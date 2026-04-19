const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

exports.publishPost = async (req, res, next) => {
  try {
    const { id } = req.body;
    const post = await Post.findByIdAndUpdate(id, { status: 'published' }, { new: true, runValidators: true });
    
    if (!post) {
      return next(new AppError('No post found with that ID', 404));
    }

    res.status(200).json({ status: 'success', data: { post } });
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    
    if (!post) {
      return next(new AppError('No post found with that ID', 404));
    }
    
    res.status(204).json({ status: 'success', data: null });
  } catch (err) {
    next(err);
  }
};
