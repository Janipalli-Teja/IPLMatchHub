const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    // Verify token (Simple static admin check for simplicity, a real app uses User model)
    const adminSecret = process.env.ADMIN_JWT_SECRET || 'super-secret-admin-key-which-should-be-long-enough';
    
    // In actual implementation verify against secret
    const decoded = jwt.verify(token, adminSecret);
    
    if (decoded.role !== 'admin') {
      return next(new AppError('You do not have permission to perform this action!', 403));
    }

    req.user = decoded;
    next();
  } catch (error) {
    next(new AppError('Invalid token or authorization failed.', 401));
  }
};
