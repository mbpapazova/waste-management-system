const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'my_super_secret_key';

// Middleware for authenticating users via JWT
function authenticate(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Липсва токен.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET); // { id, username, role }
    next();
  } catch {
    return res.status(401).json({ message: 'Невалиден или изтекъл токен.' });
  }
}
// Middleware for authorizing admin users
function authorizeAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Достъп само за администратори.' });
  }
  next();
}

module.exports = { authenticate, authorizeAdmin };
