const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  // Get token from header
  const authHeader = req.get('Authorization');
  if (!authHeader) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }

  // Extract token (remove 'Bearer ' part)
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }

  // Verify token
  try {
    const decodedToken = jwt.verify(token, 'mysecretkey123');
    req.userId = decodedToken.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }
};

module.exports = authenticate;