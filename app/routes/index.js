const router = require('../../config/helpers/router');
const { get, post, put, patch, del } = router
module.exports = router.routes

// List of Controllers
const helloController = require('../controllers/hello_controller');

// List of Routes
get('hello', helloController.index);
get('hello/:id', helloController.helloTo);