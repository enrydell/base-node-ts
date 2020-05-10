exports.HomeController = class HomeController {
  async index(req, res) {
    console.log('OI');
    res.json();
  }
}