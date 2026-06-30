const express = require('express');
const router = express.Router();
const {
  getAllArtworks,
  getArtworkById,
  createArtwork,
  buyArtwork,
  rateArtwork,
} = require('../controllers/artworkController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Public catalog routes
router.get('/', getAllArtworks);
router.get('/:id', getArtworkById);

// Protected uploads and sales routes
router.post('/', protect, restrictTo('artist'), createArtwork);
router.post('/:id/buy', protect, restrictTo('customer'), buyArtwork);
router.post('/:id/rate', protect, restrictTo('customer'), rateArtwork);

module.exports = router;
