const router = require('../../config/modules/router');
const { get, post, put, patch, del } = router

// List of Controllers
const helloController = require('../controllers/hello_controller');

// Routing list
get('hello', helloController.index);
get('hello/:id', helloController.helloTo);
post('hello/:id/edit', helloController.edit);

module.exports = router.routes