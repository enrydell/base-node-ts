const User = require('../../models/user');

module.exports = {
  login(req, res) {
    User.anyOf({cpf: req.params.cpf}, {cpfPlain: req.params.cpf}).then(users => {
      if(users.length > 0) {
        const user = users[0];
        user.isValidPassword(req.params.password).then(valid => {
          if (valid) {
            req.login(user, err => {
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

  logout(req, res) {
    req.logout();
    return res.json({ message: 'Successfully logged out' });
  }
}

// module.exports = class AuthController {
//   login(req, res) {
//     User.anyOf({cpf: req.params.cpf}, {cpfPlain: req.params.cpf}).then(users => {
//       if(users.length > 0) {
//         const user = users[0];
//         user.isValidPassword(req.params.password).then(valid => {
//           if (valid) {
//             req.login(user, err => {
//               if (err) {
//                 console.log(err);
//                 return res.status(400).json({ message: 'Não foi possível realizar o login' });
//               }
//               res.json(user.map());
//             });
//           } else {
//             res.status(400).json({ message: 'Credenciais incorretas' });
//           }
//         })
//       } else {
//         res.status(400).json({ message: 'Credenciais incorretas' });
//       }
//     })
//   }

//   logout(req, res) {
//     req.logout();
//     return res.json({ message: 'Successfully logged out' });
//   }
// }