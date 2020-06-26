const mailer = require('@base/mailer');

module.exports = {
  signup(user) {
    mailer.send({
      to: user.email,
      subject: 'Cadastro efetuado!',
      html: 'signup',
      locals: user
    }).catch(err => console.log(err));
  }
}