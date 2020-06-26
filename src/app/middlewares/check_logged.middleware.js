const User = require('../models/user');

module.exports = function(req, res, next) {
  req.retrieveUserID((err, id, done) => {
    if(!err) {
      User.findById(id)
      .then(user => done(user, next))
      .catch(err => {
        res.status(404).json({ message: 'Usuário não encontrado' });
      });
    } else {
      res.status(401).json({ message: 'Por favor, faça o login' });
    }
  });
}