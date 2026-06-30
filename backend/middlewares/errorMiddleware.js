/**
 * Global Express Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('SERVER ERROR STACK:', err);

  const statusCode = err.statusCode || 500;
  
  // Custom parsing for database duplicate errors or database connection issues
  let message = err.message || 'Internal Server Error';
  
  if (err.code === '23505') {
    // Unique violation constraint
    message = 'Duplicate value entered. That resource already exists.';
    return res.status(400).json({ success: false, message });
  }

  if (err.code === '23503') {
    // Foreign key violation
    message = 'Data reference constraint failed. Related record not found.';
    return res.status(400).json({ success: false, message });
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = errorHandler;
