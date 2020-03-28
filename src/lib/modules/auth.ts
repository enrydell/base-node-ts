import { helpers } from './helpers';

export class AuthController {
  login(req, res) {
    if (req.data.params.password == helpers.hash('12345678')) {
      const token = helpers.generateToken();
      return res.json({ token });
    } else {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
  }

  logout(req, res) {
    return res.json({ message: 'Successfully logged out' });
  }
}

export function checkLogged(req) {
  return new Promise((resolve, reject) => {
    const message = { statusCode: 200, response: {} }
    // message = { statusCode: 400, response: { message: 'Login required' } }
    return resolve(message);
  });
}