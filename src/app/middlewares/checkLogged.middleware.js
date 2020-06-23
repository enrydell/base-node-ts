const jwt = require('jsonwebtoken');
const secrets = require('@config/secrets');
const application = require('@config/application');

exports.checkLogged = function(req, res, next) {
  if (req.headers['x-access-token']) {
    try {
      const verified = jwt.verify(req.headers['x-access-token'], secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
      res.setHeader('x-access-token', req.headers['x-access-token']);
      req.userId = verified.id;
      next();
    } catch (e) {
      return {
        status: 401,
        response: {
          message: 'Please, login first'
        }
      }
    }
  } else {
    return {
      status: 401,
      response: {
        message: 'Token not provided'
      }
    }
  }
}