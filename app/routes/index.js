const router = require('../../config/helpers/router');
const addRoute = router.addRoute
module.exports = router.routes

// List of Controllers
const helloController = require('../controllers/hello_controller');

// List of Routes
addRoute('hello', helloController.index);
addRoute('hello/:id', helloController.helloTo);