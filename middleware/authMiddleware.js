const jwt = require('jsonwebtoken');

// Reads one cookie from the raw "Cookie" request header.
function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;

  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

// Gets the token from the "Authorization: Bearer" header (Postman)
// or from the HttpOnly "token" cookie (browser frontend).
function verifyToken(req, res, next) {
  let token;
  const header = req.headers.authorization;

  if (header) {
    const parts = header.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ error: 'Invalid Authorization format' });
    }
    token = parts[1];
  } else {
    token = readCookie(req, 'token');
  }

  if (!token) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // decoded holds what was put in the token at login: id, username, email and role.
    req.user = decoded;
    next();
  });
}

module.exports = { verifyToken };
