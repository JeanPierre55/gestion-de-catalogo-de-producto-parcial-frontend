const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const JWT_SECRET = 'dev_secret_change_me';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 401, 'NO_TOKEN', 'Token de autenticacion requerido');
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    if (payload.activo === false) {
      return error(
        res,
        403,
        'USER_INACTIVE',
        'Usuario inactivo, acceso denegado'
      );
    }

    req.user = payload;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 401, 'TOKEN_EXPIRED', 'Token expirado');
    }

    return error(res, 401, 'INVALID_TOKEN', 'Token invalido');
  }
};

module.exports = {
  authenticateToken,
  JWT_SECRET,
};
