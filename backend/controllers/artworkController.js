const db = require('../config/db');

/**
 * @desc    Get all available artworks with filters
 * @route   GET /api/artworks
 * @access  Public
 */
const getAllArtworks = async (req, res, next) => {
  const { search, minPrice, maxPrice, artistId } = req.query;

  try {
    let queryText = `
      SELECT a.*, u.name as artist_name 
      FROM artworks a
      JOIN users u ON a.artist_id = u.id
      WHERE a.status = 'available'
    `;
    const params = [];
    let paramIndex = 1;

    if (search) {
      queryText += ` AND (a.title ILIKE $${paramIndex} OR a.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (minPrice) {
      queryText += ` AND a.price >= $${paramIndex}`;
      params.push(parseFloat(minPrice));
      paramIndex++;
    }

    if (maxPrice) {
      queryText += ` AND a.price <= $${paramIndex}`;
      params.push(parseFloat(maxPrice));
      paramIndex++;
    }

    if (artistId) {
      queryText += ` AND a.artist_id = $${paramIndex}`;
      params.push(artistId);
      paramIndex++;
    }

    queryText += ' ORDER BY a.created_at DESC';

    const result = await db.query(queryText, params);
    
    res.status(200).json({
      success: true,
      count: result.rows.length,
      artworks: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get artwork details by ID
 * @route   GET /api/artworks/:id
 * @access  Public
 */
const getArtworkById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const artworkResult = await db.query(
      `SELECT a.*, u.name as artist_name, ap.bio as artist_bio, ap.profile_image as artist_profile_image
       FROM artworks a
       JOIN users u ON a.artist_id = u.id
       LEFT JOIN artist_profiles ap ON u.id = ap.user_id
       WHERE a.id = $1`,
      [id]
    );

    if (artworkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found' });
    }

    // Get artwork ratings
    const ratingsResult = await db.query(
      `SELECT r.*, u.name as customer_name 
       FROM ratings r
       JOIN users u ON r.customer_id = u.id
       WHERE r.artwork_id = $1
       ORDER BY r.created_at DESC`,
      [id]
    );

    res.status(200).json({
      success: true,
      artwork: artworkResult.rows[0],
      ratings: ratingsResult.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add/Upload a new artwork
 * @route   POST /api/artworks
 * @access  Private (Artist only)
 */
const createArtwork = async (req, res, next) => {
  const { title, description, image_url, price } = req.body;
  const artistId = req.user.id;

  if (!title || !image_url || !price) {
    return res.status(400).json({ success: false, message: 'Title, Image URL, and Price are required' });
  }

  try {
    const result = await db.query(
      `INSERT INTO artworks (title, description, image_url, price, status, artist_id) 
       VALUES ($1, $2, $3, $4, 'available', $5) 
       RETURNING *`,
      [title, description, image_url, parseFloat(price), artistId]
    );

    res.status(201).json({
      success: true,
      message: 'Artwork uploaded successfully',
      artwork: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Buy a 1-of-1 artwork immediately (using ACID transactions)
 * @route   POST /api/artworks/:id/buy
 * @access  Private (Customer only)
 */
const buyArtwork = async (req, res, next) => {
  const { id } = req.params;
  const buyerId = req.user.id;

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Fetch artwork details and lock row for update to prevent race conditions
    const artworkResult = await client.query(
      'SELECT id, title, price, status, artist_id FROM artworks WHERE id = $1 FOR UPDATE',
      [id]
    );

    if (artworkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Artwork not found' });
    }

    const artwork = artworkResult.rows[0];

    // 2. Validate current availability
    if (artwork.status !== 'available') {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        success: false, 
        message: `Purchase failed. This artwork is already ${artwork.status}.` 
      });
    }

    // 3. Prevent buying own artwork
    if (artwork.artist_id === buyerId) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'You cannot purchase your own artwork' });
    }

    // 4. Update status to 'sold'
    await client.query(
      "UPDATE artworks SET status = 'sold', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
      [id]
    );

    // 5. Create Transaction Record
    await client.query(
      'INSERT INTO transactions (artwork_id, buyer_id, seller_id, amount) VALUES ($1, $2, $3, $4)',
      [id, buyerId, artwork.artist_id, artwork.price]
    );

    // 6. Reward artist with Ranking Points (+100 for a sale)
    await client.query(
      'UPDATE artist_profiles SET ranking_points = ranking_points + 100 WHERE user_id = $1',
      [artwork.artist_id]
    );

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: `Successfully purchased "${artwork.title}" for $${artwork.price}!`,
      artworkId: id,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * @desc    Rate a purchased artwork
 * @route   POST /api/artworks/:id/rate
 * @access  Private (Customer only)
 */
const rateArtwork = async (req, res, next) => {
  const { id } = req.params;
  const customerId = req.user.id;
  const { rating_value, comment } = req.body;

  if (!rating_value || rating_value < 1 || rating_value > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Verify that the artwork is sold and was purchased by this user OR verify it is sold
    // (To let any buyer rate their purchase, or let customers rate any sold artwork. Let's enforce that a buyer must have a transaction to rate it, which is the most robust e-commerce rule).
    const txResult = await client.query(
      'SELECT id, seller_id FROM transactions WHERE artwork_id = $1 AND buyer_id = $2',
      [id, customerId]
    );

    if (txResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(403).json({ 
        success: false, 
        message: 'You can only rate artworks that you have purchased.' 
      });
    }

    const sellerId = txResult.rows[0].seller_id;

    // 2. Insert rating
    const ratingResult = await client.query(
      `INSERT INTO ratings (artwork_id, customer_id, rating_value, comment) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (artwork_id, customer_id) 
       DO UPDATE SET rating_value = EXCLUDED.rating_value, comment = EXCLUDED.comment, created_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [id, customerId, rating_value, comment]
    );

    // 3. Recalculate Artist's average rating and adjust ranking points
    // Let's get all ratings for this artist's artworks
    const artistRatings = await client.query(
      `SELECT r.rating_value 
       FROM ratings r
       JOIN artworks a ON r.artwork_id = a.id
       WHERE a.artist_id = $1`,
      [sellerId]
    );

    const totalRatings = artistRatings.rows.length;
    const sumRatings = artistRatings.rows.reduce((sum, r) => sum + r.rating_value, 0);
    const averageRating = totalRatings > 0 ? (sumRatings / totalRatings).toFixed(2) : 0.00;

    // Give points: average_rating * 10 + totalRatings * 10
    const ratingPointsBonus = Math.round(averageRating * 20 + totalRatings * 10);

    // Update Artist Profile
    await client.query(
      `UPDATE artist_profiles 
       SET average_rating = $1,
           ranking_points = ranking_points + $2
       WHERE user_id = $3`,
      [averageRating, ratingPointsBonus, sellerId]
    );

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully',
      rating: ratingResult.rows[0],
      artistAverageRating: averageRating,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

module.exports = {
  getAllArtworks,
  getArtworkById,
  createArtwork,
  buyArtwork,
  rateArtwork,
};
