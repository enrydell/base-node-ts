const { User } = require('../models/user');

exports.setUser = function(req, res) {
  return new Promise(async (resolve, reject) => {
    if (req.headers['access-token']) {
      const user = (await User.where({token: req.headers['access-token']}))[0];
      if (user) {
        req.currentUser = user;
        resolve();
      } else {
        reject({ status: 400, response: { message: 'Session expired, please relogin' }})
      }
    } else {
      reject({ status: 400, response: { message: 'It is needed to login first' } });
    }
  });
}