const { hash, generateToken, isValid } = require('@base/helpers');
const { User } = require('../../models/user');

exports.AuthController = class AuthController {
  async login(req, res) {
    const user = (await User.anyOf({cpf: req.params.cpf}, {cpfPlain: req.params.cpf}))[0];
    if (await user.isValidPassword(req.params.password)) {
      const token = generateToken();
      user.update({ token })
      return res.header('access-token', token).json();
    } else {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
  }

  logout(req, res) {
    await req.currentUser.update({ token: '' });
    return res.json({ message: 'Successfully logged out' });
  }
}