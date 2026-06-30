const db = require('../config/db');

/**
 * Helper function to settle expired auctions on-the-fly.
 * Ensures data consistency without depending strictly on external cron tasks.
 */
const settleExpiredAuctions = async () => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Get all active auctions that have passed their end time
    const expiredAuctions = await client.query(
      `SELECT a.id, a.artwork_id, a.current_bid, a.highest_bidder_id, art.artist_id, art.title
       FROM auctions a
       JOIN artworks art ON a.artwork_id = art.id
       WHERE a.status = 'active' AND a.end_time <= CURRENT_TIMESTAMP
       FOR UPDATE OF a`
    );

    for (const auction of expiredAuctions.rows) {
      if (auction.highest_bidder_id) {
        // Sold to highest bidder
        // Update auction status
        await client.query(
          "UPDATE auctions SET status = 'ended', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [auction.id]
        );

        // Update artwork status
        await client.query(
          "UPDATE artworks SET status = 'sold', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [auction.artwork_id]
        );

        // Insert Transaction Record
        await client.query(
          'INSERT INTO transactions (artwork_id, buyer_id, seller_id, amount) VALUES ($1, $2, $3, $4)',
          [auction.artwork_id, auction.highest_bidder_id, auction.artist_id, auction.current_bid]
        );

        // Reward artist ranking points
        await client.query(
          'UPDATE artist_profiles SET ranking_points = ranking_points + 150 WHERE user_id = $1',
          [auction.artist_id]
        );
      } else {
        // Expired with no bids: Return artwork to 'available' status
        await client.query(
          "UPDATE auctions SET status = 'ended', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [auction.id]
        );

        await client.query(
          "UPDATE artworks SET status = 'available', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
          [auction.artwork_id]
        );
      }
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error settling expired auctions:', error);
  } finally {
    client.release();
  }
};

/**
 * @desc    Get all active auctions
 * @route   GET /api/auctions
 * @access  Public
 */
const getActiveAuctions = async (req, res, next) => {
  try {
    // Settle first to display clean data
    await settleExpiredAuctions();

    const result = await db.query(
      `SELECT auc.id, auc.start_price, auc.current_bid, auc.end_time, auc.status,
              art.id as artwork_id, art.title, art.description, art.image_url, art.price as original_price,
              u.name as artist_name, hb.name as highest_bidder_name
       FROM auctions auc
       JOIN artworks art ON auc.artwork_id = art.id
       JOIN users u ON art.artist_id = u.id
       LEFT JOIN users hb ON auc.highest_bidder_id = hb.id
       WHERE auc.status = 'active'
       ORDER BY auc.end_time ASC`
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      auctions: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Place a bid on an active auction
 * @route   POST /api/auctions/:id/bid
 * @access  Private (Customer only)
 */
const placeBid = async (req, res, next) => {
  const auctionId = req.params.id;
  const bidderId = req.user.id;
  const { bidAmount } = req.body;

  if (!bidAmount || isNaN(bidAmount) || parseFloat(bidAmount) <= 0) {
    return res.status(400).json({ success: false, message: 'Please provide a valid positive bid amount.' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Fetch auction and lock row
    const auctionResult = await client.query(
      `SELECT auc.*, art.artist_id, art.title 
       FROM auctions auc
       JOIN artworks art ON auc.artwork_id = art.id
       WHERE auc.id = $1 FOR UPDATE`,
      [auctionId]
    );

    if (auctionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Auction not found.' });
    }

    const auction = auctionResult.rows[0];

    // 2. Check if auction has expired
    const now = new Date();
    const endTime = new Date(auction.end_time);
    
    if (auction.status !== 'active' || now >= endTime) {
      await client.query('ROLLBACK');
      // Run settlement trigger to clean up state
      await settleExpiredAuctions();
      return res.status(400).json({ success: false, message: 'Bidding failed. This auction has ended.' });
    }

    // 3. Artist cannot bid on their own auction
    if (auction.artist_id === bidderId) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'You cannot bid on your own artwork.' });
    }

    // 4. Validate bid amount
    const parsedBid = parseFloat(bidAmount);
    const minRequiredBid = parseFloat(auction.current_bid) || parseFloat(auction.start_price);
    
    // Check if new bid is greater than current bid
    // If it's the first bid, it should be at least >= start_price.
    // Otherwise, it must be strictly higher than current_bid.
    const isFirstBid = auction.highest_bidder_id === null;
    const isValidAmount = isFirstBid ? (parsedBid >= minRequiredBid) : (parsedBid > minRequiredBid);

    if (!isValidAmount) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Bid must be higher than current highest bid of $${minRequiredBid}.`,
      });
    }

    // 5. Update auction
    await client.query(
      `UPDATE auctions 
       SET current_bid = $1, highest_bidder_id = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3`,
      [parsedBid, bidderId, auctionId]
    );

    // 6. Insert Bid Log
    await client.query(
      `INSERT INTO bids (auction_id, bidder_id, bid_amount) 
       VALUES ($1, $2, $3)`,
      [auctionId, bidderId, parsedBid]
    );

    await client.query('COMMIT');

    res.status(200).json({
      success: true,
      message: `Bid of $${parsedBid} successfully placed on "${auction.title}"!`,
      currentBid: parsedBid,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * @desc    Get bidding history for an auction
 * @route   GET /api/auctions/:id/history
 * @access  Public
 */
const getAuctionHistory = async (req, res, next) => {
  const auctionId = req.params.id;

  try {
    const result = await db.query(
      `SELECT b.id, b.bid_amount, b.created_at, u.name as bidder_name
       FROM bids b
       JOIN users u ON b.bidder_id = u.id
       WHERE b.auction_id = $1
       ORDER BY b.bid_amount DESC`,
      [auctionId]
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      bids: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveAuctions,
  placeBid,
  getAuctionHistory,
};
