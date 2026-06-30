const jwt = require("jsonwebtoken");

const JWT_SECRET =
  process.env.JWT_SECRET || "super_secret_jwt_key_aura_gallery_123!";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

/**
 * Generate a JWT token and attach it to the Express response object as an HttpOnly cookie.
 * @param {object} res Express Response Object
 * @param {object} user User payload (id, role, email, name)
 */
const generateToken = (res, user) => {
  const token = jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  );

  // Set cookie configurations
  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  };

  res.cookie("auth_token", token, cookieOptions);
  return token;
};

/**
 * Clear the authentication cookie.
 * @param {object} res Express Response Object
 */
const clearToken = (res) => {
  res.clearCookie("auth_token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });
};

module.exports = {
  generateToken,
  clearToken,
};
