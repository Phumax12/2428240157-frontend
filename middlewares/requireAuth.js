const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { errorHttp } = require('./errorHandler');

async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return next(errorHttp(401, 'Silakan login untuk melanjutkan'));

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id nama email role');
    if (!user) return next(errorHttp(401, 'Sesi tidak valid. Silakan login kembali'));
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(errorHttp(401, 'Token tidak valid atau sudah kedaluwarsa'));
    }
    return next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(errorHttp(403, 'Aksi ini hanya untuk admin'));
  return next();
}

module.exports = { requireAuth, requireAdmin };