const express = require('express');
const router = express.Router();
const {
  getUsers,
  toggleUserBan,
  deleteUser,
  moderateArtwork,
  deleteArtwork,
  moveToAuction,
  getPlatformStats,
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Enforce admin privileges on all admin endpoints
router.use(protect, restrictTo('admin'));

// User Management
router.get('/users', getUsers);
router.put('/users/:id/ban', toggleUserBan);
router.delete('/users/:id', deleteUser);

// Artwork Moderation
router.put('/artworks/:id', moderateArtwork);
router.delete('/artworks/:id', deleteArtwork);

// Auction Control
router.post('/auctions', moveToAuction);

// Platform Reporting
router.get('/reports', getPlatformStats);

module.exports = router;
