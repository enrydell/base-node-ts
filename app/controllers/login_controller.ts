export class LoginController {
  login(req, res) {
    res.json({ password: req.data.params.password, unhashedPassword: req.data.params.unhashedPassword })
  }
}