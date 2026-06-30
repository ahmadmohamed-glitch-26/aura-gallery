const db = require('../config/db');

/**
 * @desc    Get all artists sorted by ranking points (Leaderboard)
 * @route   GET /api/artists
 * @access  Public
 */
const getArtists = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.name, u.email, 
              ap.bio, ap.profile_image, ap.cover_image, ap.custom_order_price, ap.ranking_points, ap.average_rating
       FROM users u
       JOIN artist_profiles ap ON u.id = ap.user_id
       WHERE u.role = 'artist' AND u.is_banned = false
       ORDER BY ap.ranking_points DESC`
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      artists: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get artist profile details by user ID (includes portfolios)
 * @route   GET /api/artists/:id
 * @access  Public
 */
const getArtistProfile = async (req, res, next) => {
  const { id } = req.params;

  try {
    // 1. Fetch artist user and profile data
    const artistResult = await db.query(
      `SELECT u.id, u.name, u.email,
              ap.bio, ap.profile_image, ap.cover_image, ap.custom_order_price, ap.ranking_points, ap.average_rating
       FROM users u
       JOIN artist_profiles ap ON u.id = ap.user_id
       WHERE u.id = $1 AND u.role = 'artist' AND u.is_banned = false`,
      [id]
    );

    if (artistResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artist not found or suspended.' });
    }

    // 2. Fetch artist's artworks (both available and sold)
    const artworksResult = await db.query(
      `SELECT * FROM artworks WHERE artist_id = $1 ORDER BY created_at DESC`,
      [id]
    );

    const available = artworksResult.rows.filter(art => art.status === 'available');
    const sold = artworksResult.rows.filter(art => art.status === 'sold');
    const auction = artworksResult.rows.filter(art => art.status === 'auction');

    res.status(200).json({
      success: true,
      artist: artistResult.rows[0],
      portfolio: {
        all: artworksResult.rows,
        available,
        sold,
        auction,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request a custom order from an artist
 * @route   POST /api/artists/:id/custom-order
 * @access  Private (Customer only)
 */
const requestCustomOrder = async (req, res, next) => {
  const artistId = req.params.id;
  const customerId = req.user.id;
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ success: false, message: 'Please provide a description of the request.' });
  }

  try {
    // 1. Check if artist exists and get their price
    const artistResult = await db.query(
      `SELECT custom_order_price FROM artist_profiles ap
       JOIN users u ON ap.user_id = u.id
       WHERE u.id = $1 AND u.role = 'artist' AND u.is_banned = false`,
      [artistId]
    );

    if (artistResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artist not found or unavailable.' });
    }

    const price = artistResult.rows[0].custom_order_price;

    // 2. Create custom order request
    const result = await db.query(
      `INSERT INTO custom_orders (customer_id, artist_id, description, price, status)
       VALUES ($1, $2, $3, $4, 'requested')
       RETURNING *`,
      [customerId, artistId, description, price]
    );

    res.status(201).json({
      success: true,
      message: 'Custom order request sent successfully!',
      order: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get custom orders (Artist or Customer)
 * @route   GET /api/artists/dashboard/custom-orders
 * @access  Private (Artist or Customer)
 */
const getMyCustomOrders = async (req, res, next) => {
  const userId = req.user.id;
  const role = req.user.role;

  try {
    let queryText;
    if (role === 'artist') {
      queryText = `
        SELECT co.*, u.name as customer_name, u.email as customer_email
        FROM custom_orders co
        JOIN users u ON co.customer_id = u.id
        WHERE co.artist_id = $1
        ORDER BY co.created_at DESC
      `;
    } else {
      queryText = `
        SELECT co.*, u.name as artist_name, u.email as artist_email
        FROM custom_orders co
        JOIN users u ON co.artist_id = u.id
        WHERE co.customer_id = $1
        ORDER BY co.created_at DESC
      `;
    }

    const result = await db.query(queryText, [userId]);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      orders: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept or Decline custom order
 * @route   PUT /api/artists/dashboard/custom-orders/:id
 * @access  Private (Artist only)
 */
const updateCustomOrderStatus = async (req, res, next) => {
  const orderId = req.params.id;
  const artistId = req.user.id;
  const { status } = req.body; // 'accepted', 'declined', 'completed'

  if (!status || !['accepted', 'declined', 'completed'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status transition.' });
  }

  try {
    // 1. Verify ownership of custom order
    const checkOrder = await db.query(
      `SELECT id, status FROM custom_orders WHERE id = $1 AND artist_id = $2`,
      [orderId, artistId]
    );

    if (checkOrder.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Custom order request not found.' });
    }

    // 2. Update status
    const result = await db.query(
      `UPDATE custom_orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING *`,
      [status, orderId]
    );

    // If order was completed, award the artist points
    if (status === 'completed') {
      await db.query(
        'UPDATE artist_profiles SET ranking_points = ranking_points + 80 WHERE user_id = $1',
        [artistId]
      );
    }

    res.status(200).json({
      success: true,
      message: `Custom order status updated to ${status}.`,
      order: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getArtists,
  getArtistProfile,
  requestCustomOrder,
  getMyCustomOrders,
  updateCustomOrderStatus,
};
