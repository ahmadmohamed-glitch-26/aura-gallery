const db = require('../config/db');

/**
 * @desc    Get all registered users (except Admins)
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT id, name, email, role, is_banned, created_at 
       FROM users 
       WHERE role != 'admin' 
       ORDER BY created_at DESC`
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle Ban/Suspension status for a user
 * @route   PUT /api/admin/users/:id/ban
 * @access  Private (Admin only)
 */
const toggleUserBan = async (req, res, next) => {
  const userId = req.params.id;

  try {
    // Check user role
    const checkUser = await db.query('SELECT id, name, role, is_banned FROM users WHERE id = $1', [userId]);
    
    if (checkUser.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (checkUser.rows[0].role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot ban administrative users.' });
    }

    const currentBanStatus = checkUser.rows[0].is_banned;
    const newBanStatus = !currentBanStatus;

    await db.query('UPDATE users SET is_banned = $1 WHERE id = $2', [newBanStatus, userId]);

    res.status(200).json({
      success: true,
      message: `User "${checkUser.rows[0].name}" has been successfully ${newBanStatus ? 'banned' : 'unbanned'}.`,
      user: {
        id: userId,
        is_banned: newBanStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user account
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin only)
 */
const deleteUser = async (req, res, next) => {
  const userId = req.params.id;

  try {
    const checkUser = await db.query('SELECT id, name, role FROM users WHERE id = $1', [userId]);
    
    if (checkUser.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (checkUser.rows[0].role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete administrative users.' });
    }

    await db.query('DELETE FROM users WHERE id = $1', [userId]);

    res.status(200).json({
      success: true,
      message: `User account "${checkUser.rows[0].name}" has been permanently deleted.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Moderate/Edit details of any artwork
 * @route   PUT /api/admin/artworks/:id
 * @access  Private (Admin only)
 */
const moderateArtwork = async (req, res, next) => {
  const artworkId = req.params.id;
  const { title, description, price, status } = req.body;

  try {
    const checkArtwork = await db.query('SELECT id, status FROM artworks WHERE id = $1', [artworkId]);
    if (checkArtwork.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    // Do update
    const result = await db.query(
      `UPDATE artworks 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           price = COALESCE($3, price),
           status = COALESCE($4, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [title, description, price ? parseFloat(price) : null, status, artworkId]
    );

    res.status(200).json({
      success: true,
      message: 'Artwork moderated successfully.',
      artwork: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete any artwork
 * @route   DELETE /api/admin/artworks/:id
 * @access  Private (Admin only)
 */
const deleteArtwork = async (req, res, next) => {
  const artworkId = req.params.id;

  try {
    const checkArtwork = await db.query('SELECT id, title FROM artworks WHERE id = $1', [artworkId]);
    if (checkArtwork.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    await db.query('DELETE FROM artworks WHERE id = $1', [artworkId]);

    res.status(200).json({
      success: true,
      message: `Artwork "${checkArtwork.rows[0].title}" has been deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Move available artwork to Auction
 * @route   POST /api/admin/auctions
 * @access  Private (Admin only)
 */
const moveToAuction = async (req, res, next) => {
  const { artworkId, startPrice, durationDays } = req.body;

  if (!artworkId || !startPrice) {
    return res.status(400).json({ success: false, message: 'Artwork ID and Starting Price are required.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Fetch artwork and check status
    const artworkResult = await client.query(
      'SELECT id, status, price, title FROM artworks WHERE id = $1 FOR UPDATE',
      [artworkId]
    );

    if (artworkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Artwork not found.' });
    }

    const artwork = artworkResult.rows[0];

    if (artwork.status !== 'available') {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        success: false, 
        message: `Only available artworks can be moved to auction. Current status: ${artwork.status}` 
      });
    }

    // 2. Transition artwork status to 'auction'
    await client.query(
      "UPDATE artworks SET status = 'auction', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
      [artworkId]
    );

    // 3. Create active auction row
    const days = durationDays ? parseInt(durationDays) : 7;
    const endTime = new Date();
    endTime.setDate(endTime.getDate() + days);

    const auctionResult = await client.query(
      `INSERT INTO auctions (artwork_id, start_price, current_bid, end_time, status)
       VALUES ($1, $2, $2, $3, 'active')
       RETURNING *`,
      [artworkId, parseFloat(startPrice), endTime]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: `Artwork "${artwork.title}" successfully moved to Auction page.`,
      auction: auctionResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * @desc    Generate admin dashboard reports and performance analytics
 * @route   GET /api/admin/reports
 * @access  Private (Admin only)
 */
const getPlatformStats = async (req, res, next) => {
  try {
    // 1. Total sales revenue (from direct purchases and completed custom orders)
    const revenueResult = await db.query(
      `SELECT 
        COALESCE(SUM(amount), 0) as direct_revenue,
        (SELECT COALESCE(SUM(price), 0) FROM custom_orders WHERE status = 'completed') as custom_revenue
       FROM transactions`
    );
    const directRevenue = parseFloat(revenueResult.rows[0].direct_revenue);
    const customRevenue = parseFloat(revenueResult.rows[0].custom_revenue);
    const totalRevenue = directRevenue + customRevenue;

    // 2. Artwork stock distributions
    const artworksCount = await db.query(
      `SELECT status, COUNT(*) as count 
       FROM artworks 
       GROUP BY status`
    );
    const artworkStats = { available: 0, sold: 0, auction: 0 };
    artworksCount.rows.forEach(row => {
      artworkStats[row.status] = parseInt(row.count);
    });

    // 3. User distributions
    const usersCount = await db.query(
      `SELECT role, COUNT(*) as count 
       FROM users 
       WHERE role != 'admin'
       GROUP BY role`
    );
    const userStats = { customer: 0, artist: 0 };
    usersCount.rows.forEach(row => {
      userStats[row.role] = parseInt(row.count);
    });

    // 4. Top Performing Artists (by rating and accumulated ranking points)
    const topArtists = await db.query(
      `SELECT u.name, ap.ranking_points, ap.average_rating,
              (SELECT COUNT(*) FROM artworks WHERE artist_id = u.id AND status = 'sold') as sales_count
       FROM users u
       JOIN artist_profiles ap ON u.id = ap.user_id
       WHERE u.role = 'artist'
       ORDER BY ap.ranking_points DESC, ap.average_rating DESC
       LIMIT 5`
    );

    // 5. Recent Transaction logs
    const recentTx = await db.query(
      `SELECT t.id, t.amount, t.created_at,
              art.title as artwork_title,
              b.name as buyer_name,
              s.name as seller_name
       FROM transactions t
       JOIN artworks art ON t.artwork_id = art.id
       JOIN users b ON t.buyer_id = b.id
       JOIN users s ON t.seller_id = s.id
       ORDER BY t.created_at DESC
       LIMIT 5`
    );

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        directRevenue,
        customRevenue,
        artworks: artworkStats,
        users: userStats,
      },
      topArtists: topArtists.rows,
      recentTransactions: recentTx.rows,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  toggleUserBan,
  deleteUser,
  moderateArtwork,
  deleteArtwork,
  moveToAuction,
  getPlatformStats,
};
