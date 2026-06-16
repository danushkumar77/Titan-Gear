import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sports_ecommerce_secret_key_12345';
const TOKEN_EXPIRY = '7d';

/**
 * Sign a token containing user details
 * @param {Object} payload 
 * @returns {string} token
 */
export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Verify a token and decode its payload
 * @param {string} token 
 * @returns {Object|null} decoded payload or null
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    console.error('JWT Verification error:', error.message);
    return null;
  }
}

/**
 * Extract token from standard Request object cookies
 * @param {Request} req 
 * @returns {string|null} token
 */
export function getTokenFromRequest(req) {
  // Try reading from cookies first (for browser sessions)
  let token = null;
  
  if (req.cookies && typeof req.cookies.get === 'function') {
    token = req.cookies.get('token')?.value;
  } else if (req.headers && typeof req.headers.get === 'function') {
    // Try Authorization Header (Bearer token)
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  // Fallback for Node.js req.headers in pages or api routes if parsed differently
  if (!token && req.headers && req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=');
      acc[key] = value;
      return acc;
    }, {});
    token = cookies['token'];
  }

  return token;
}
