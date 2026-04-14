const jwt = require('jsonwebtoken');
const users = require('../data/users');
const { success, error } = require('../utils/response');

const JWT_SECRET = 'dev_secret_change_me';

const login = (req, res) => {
  const { usuario, password } = req.body;

  const user = users.find((u) => u.usuario === usuario);

  if (!user || user.password !== password) {
    return error(
      res,
      401,
      'INVALID_CREDENTIALS',
      'Usuario o password incorrectos'
    );
  }

  const token = jwt.sign(
    {
      sub: user.id,
      usuario: user.usuario,
      activo: user.activo,
    },
    JWT_SECRET,
    {
      expiresIn: '1h',
    }
  );

  return success(res, 200, {
    access_token: token,
    token_type: 'Bearer',
    expires_in: 3600,
  });
};

module.exports = {
  login,
};
