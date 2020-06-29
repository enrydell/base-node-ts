import mailer from '@base/mailer';

function signup(user) {
  mailer.send({
    to: user.email,
    subject: 'Cadastro efetuado!',
    html: 'signup',
    locals: user
  }).catch(err => console.log(err));
}

export {
  signup
}