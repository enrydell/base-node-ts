const { hash, generateToken, isValid } = require('@base/helpers');
const { User } = require('../../models/user');
const secrets = require('@config/secrets');
const jwt = require('jsonwebtoken');
const application = require('@config/application');

exports.AuthController = class AuthController {
  login(req, res) {
    User.anyOf({cpf: req.params.cpf}, {cpfPlain: req.params.cpf}).then(users => {
      const user = users[0];
      user.isValidPassword(req.params.password).then(valid => {
        if (valid) {
          const token = jwt.sign({ id: user.id }, secrets.JWT_SECRET_KEY, application.jwtSignOptions);
          res.setHeader('X-Access-Token', token);
          res.json();
        }
      })
    })
  }

  logout(req, res) {
    res.setHeader('X-Access-Token', null);
    return res.json({ message: 'Successfully logged out' });
  }
}