const jwt = require('jsonwebtoken');
const authService = require('../services/authService');
const { getJwtConfiguration } = require('../config/jwt');

function unauthorized(res, message = 'Autenticação necessária.') {
  return res.status(401).json({ message });
}

async function authenticateToken(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    return unauthorized(res);
  }

  let payload;
  try {
    const { secret } = getJwtConfiguration();
    payload = jwt.verify(match[1], secret);
  } catch (error) {
    if (error && error.code === 'JWT_CONFIG_ERROR') {
      return next(error);
    }

    return unauthorized(res, 'Token inválido ou expirado.');
  }

  if (!payload || typeof payload.sub !== 'string' || !/^\d+$/.test(payload.sub)) {
    return unauthorized(res, 'Token inválido ou expirado.');
  }

  try {
    const user = await authService.findActiveUserById(payload.sub);
    if (!user) {
      return unauthorized(res, 'Token inválido ou expirado.');
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authenticateToken;
