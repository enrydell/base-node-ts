const secrets = require('@config/secrets');
const jwt = require('jsonwebtoken');
const application = require('@config/application');
const redis = require('redis').createClient();

module.exports = {
  signIn: function(user, req) {
    const token = jwt.sign({ id: user.id || user._id }, secrets.JWT_SECRET_KEY, application.jwtSignOptions);
    req.headers['authorization'] = `Bearer ${token}`;
  },

  logOut: function(req) {
    let decoded;
    try {
      decoded = jwt.verify(req.headers['authorization'].replace('Bearer ', ''), secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
    } catch(e) {
      console.log.bind(req)(e);
    } finally {
      redis.set(`${decoded.id}_${decoded.iat}`, req.headers['authorization'].replace('Bearer ', ''));
      const now = new Date();
      const tokenExpirationDate = new Date(decoded.exp * 1000);
      const timeLeft = (tokenExpirationDate.getTime() - now.getTime())/1000
      redis.expire(`${decoded.id}_${decoded.iat}`, parseInt(timeLeft));
      req.headers['authorization'] = null;
    }
  },

  verify: function(token) {
    try {
      return jwt.verify(token, secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
    } catch(e) {
      console.error(e);
      return undefined;
    }
  },

  retrieveUserID: function(callback) {
    let decoded;
    try {
      decoded = jwt.verify(this.headers['authorization'].replace('Bearer ', ''), secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
    } catch(e) {
      callback(e, null, null);
    } finally {
      redis.get(`${decoded.id}_${decoded.iat}`, (err, value) => {
        if (err || value) {
          callback(err || 'Token already logged out', null, null);
        } else {
          callback(false, decoded.id, (user, next = () => {}) => {
            this.currentUser = user;
            next();
          });
        }
      });
    }
  }
}