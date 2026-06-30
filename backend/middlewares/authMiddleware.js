const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_aura_gallery_123!';

/**
 * Protect routes - verifies JWT from cookies or headers
 */
const protect = async (req, res, next) => {
  let token;

  // 1. Read token from HttpOnly cookies or Authorization header
  if (req.cookies && req.cookies.auth_token) {
    token = req.cookies.auth_token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.',
    });
  }

  try {
    // 2. Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // 3. Check if user still exists in database
    const userQuery = await db.query('SELECT id, name, email, role FROM users WHERE id = $1', [decoded.id]);
    
    if (userQuery.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    // 4. Attach user object to req
    req.user = userQuery.rows[0];
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error);
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }
};

/**
 * Restrict access based on user roles (RBAC)
 * @param {...string} roles Allowed user roles e.g. 'admin', 'artist', 'customer'
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Permission denied. Your role (${req.user ? req.user.role : 'unauthenticated'}) is not authorized to access this resource.`,
      });
    }
    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
