const { User } = require('../models/user');
const jwt = require('jsonwebtoken');
const secrets = require('@config/secrets');
const application = require('@config/application');

exports.setUser = function(req, res, next) {
  User.findById(req.userId).then(user => {
    delete req.userId;
    req.currentUser = user;
    next();
  });
}