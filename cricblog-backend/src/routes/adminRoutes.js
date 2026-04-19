const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const adminController = require('../controllers/adminController');

router.use(authMiddleware.protect);

router.post('/publish', adminController.publishPost);
router.delete('/post/:id', adminController.deletePost);

module.exports = router;
