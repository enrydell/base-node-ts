import User from '../../models/user';

export default {
  login(req: any, res: any) {
    User.anyOf({cpf: req.params.cpf}, {cpfPlain: req.params.cpf}).then((users: any[]) => {
      if(users.length > 0) {
        const user = users[0];
        user.isValidPassword(req.params.password).then((valid: boolean) => {
          if (valid) {
            req.login(user, (err: any) => {
              if (err) {
                console.log(err);
                return res.status(400).json({ message: 'Não foi possível realizar o login' });
              }
              res.json(user.map());
            });
          } else {
            res.status(400).json({ message: 'Credenciais incorretas' });
          }
        })
      } else {
        res.status(400).json({ message: 'Credenciais incorretas' });
      }
    })
  },

  logout(req: any, res: any) {
    req.logout();
    return res.json({ message: 'Successfully logged out' });
  }
}