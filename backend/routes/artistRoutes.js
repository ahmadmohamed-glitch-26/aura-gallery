const express = require('express');
const router = express.Router();
const {
  getArtists,
  getArtistProfile,
  requestCustomOrder,
  getMyCustomOrders,
  updateCustomOrderStatus,
} = require('../controllers/artistController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public artist routes
router.get('/', getArtists);
router.get('/:id', getArtistProfile);

// Protected custom orders routes
router.post('/:id/custom-order', protect, restrictTo('customer'), requestCustomOrder);
router.get('/dashboard/custom-orders', protect, getMyCustomOrders);
router.put('/dashboard/custom-orders/:id', protect, restrictTo('artist'), updateCustomOrderStatus);

module.exports = router;
