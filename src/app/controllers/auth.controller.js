const { hash, generateToken } = require('@base/helpers');

exports.AuthController = class AuthController {
  login(req, res) {
    if (req.data.params.password == hash('12345678')) {
      const token = generateToken();
      return res.json({ token });
    } else {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
  }

  logout(req, res) {
    return res.json({ message: 'Successfully logged out' });
  }
}