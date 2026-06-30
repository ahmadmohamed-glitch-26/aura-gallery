const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { generateToken, clearToken } = require('../utils/jwt');

/**
 * @desc    Register a new user (Customer or Artist)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  if (!['customer', 'artist'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role selection' });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Check if user already exists
    const userExist = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userExist.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // 2. Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 3. Create user
    const newUserResult = await client.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
      [name, email.toLowerCase(), passwordHash, role]
    );
    const user = newUserResult.rows[0];

    // 4. Create Artist Profile if role is 'artist'
    if (role === 'artist') {
      await client.query(
        'INSERT INTO artist_profiles (user_id, bio, custom_order_price) VALUES ($1, $2, $3)',
        [user.id, 'Welcome to my gallery bio!', 500.00]
      );
    }

    await client.query('COMMIT');

    // 5. Generate token and set cookie
    generateToken(res, user);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

/**
 * @desc    Log in a user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  try {
    // 1. Check user exists
    const userResult = await db.query(
      'SELECT id, name, email, password_hash, role, is_banned FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = userResult.rows[0];

    // 2. Check if user is banned
    // We check if the column exists in db or if is_banned is truthy.
    if (user.is_banned) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by the administrator.',
      });
    }

    // 3. Verify password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // 4. Generate token and set cookie
    generateToken(res, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out a user / Clear auth cookies
 * @route   POST /api/auth/logout
 * @access  Public
 */
const logout = async (req, res) => {
  clearToken(res);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let queryText = 'SELECT id, name, email, role, created_at FROM users WHERE id = $1';
    
    if (req.user.role === 'artist') {
      queryText = `
        SELECT u.id, u.name, u.email, u.role, u.created_at,
               ap.bio, ap.profile_image, ap.cover_image, ap.custom_order_price, ap.ranking_points, ap.average_rating
        FROM users u
        LEFT JOIN artist_profiles ap ON u.id = ap.user_id
        WHERE u.id = $1
      `;
    }

    const result = await db.query(queryText, [userId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    res.status(200).json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Artist Profile info
 * @route   PUT /api/auth/profile
 * @access  Private (Artist only)
 */
const updateArtistProfile = async (req, res, next) => {
  const { name, bio, profile_image, cover_image, custom_order_price } = req.body;
  const userId = req.user.id;

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Update basic user info
    if (name) {
      await client.query('UPDATE users SET name = $1 WHERE id = $2', [name, userId]);
    }

    // 2. Update artist profile details
    const priceVal = custom_order_price ? parseFloat(custom_order_price) : 500.00;
    
    await client.query(
      `UPDATE artist_profiles 
       SET bio = COALESCE($1, bio), 
           profile_image = COALESCE($2, profile_image), 
           cover_image = COALESCE($3, cover_image), 
           custom_order_price = COALESCE($4, custom_order_price),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $5`,
      [bio, profile_image, cover_image, priceVal, userId]
    );

    await client.query('COMMIT');

    // Load full updated user record
    const updatedUserResult = await db.query(
      `SELECT u.id, u.name, u.email, u.role,
              ap.bio, ap.profile_image, ap.cover_image, ap.custom_order_price, ap.ranking_points, ap.average_rating
       FROM users u
       LEFT JOIN artist_profiles ap ON u.id = ap.user_id
       WHERE u.id = $1`,
      [userId]
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUserResult.rows[0],
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateArtistProfile,
};
