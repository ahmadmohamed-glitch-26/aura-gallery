const express = require('express');
const router = express.Router();
const {
  getActiveAuctions,
  placeBid,
  getAuctionHistory,
} = require('../controllers/auctionController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public auction routes
router.get('/', getActiveAuctions);
router.get('/:id/history', getAuctionHistory);

// Protected bidding routes
router.post('/:id/bid', protect, restrictTo('customer'), placeBid);

module.exports = router;
