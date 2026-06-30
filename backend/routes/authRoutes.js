const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  logout, 
  getMe, 
  updateArtistProfile 
} = require('../controllers/authController');
const rateLimit = require('express-rate-limit');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Stricter rate limiter specifically for authentication endpoints to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 15, // Max 15 registration/login attempts per hour per IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP. Please try again after an hour.',
  },
});

// Public auth routes
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);

// Protected auth routes
router.get('/me', protect, getMe);
router.put('/profile', protect, restrictTo('artist'), updateArtistProfile);

module.exports = router;
