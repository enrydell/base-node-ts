const secrets = require('@config/secrets');
const jwt = require('jsonwebtoken');
const application = require('@config/application');

module.exports = {
  signIn: function(user, req) {
    const token = jwt.sign({ id: user.id || user._id }, secrets.JWT_SECRET_KEY, application.jwtSignOptions);
    req.headers['x-access-token'] = token;
  },

  logOut: function(req) {
    req.headers['x-access-token'] = null;
  },

  verify: function(token) {
    try {
      return jwt.verify(token, secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
    } catch(e) {
      return undefined;
    }
  },

  retrieveUserID: function(callback) {
    try {
      const { id } = jwt.verify(this.headers['x-access-token'], secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
      callback(false, id, (user, next = () => {}) => {
        this.currentUser = user;
        next();
      })
    } catch(e) {
      callback(e, null, null);
    }
  }
}