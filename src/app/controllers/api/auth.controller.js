const { hash, generateToken, isValid } = require('@base/helpers');

exports.AuthController = class AuthController {
  async login(req, res) {
    if (await isValid(req.data.params.password, '$2b$08$N4vgaBkukiEjHYZrmomhru68j3A9GhqA545UW5lNfT0JtB7R6GUM2')) {
      const token = generateToken();
      return res.json({ token, password: await hash(req.data.params.password) });
    } else {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
  }

  logout(req, res) {
    return res.json({ message: 'Successfully logged out' });
  }
}