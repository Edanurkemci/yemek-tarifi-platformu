const jwt = require('jsonwebtoken');
const { User } = require('../models');

const { getJwtSecret } = require('../config/jwt');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Yetkilendirme basligi (Bearer token) gerekli.' });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findByPk(payload.userId, {
      attributes: ['id', 'name', 'email', 'role'],
    });

    if (!user) {
      return res.status(401).json({ error: 'Gecersiz veya suresi dolmus token.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token dogrulanamadi.' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Bu islem icin yetkiniz bulunmuyor.' });
    }
    return next();
  };
}

module.exports = { authenticate, authorizeRoles };
