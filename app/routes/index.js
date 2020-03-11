const router = require('../../config/modules/router');
const { get, post, put, patch, del } = router

// Routing list
get('hello', 'hello_controller.index');
get('hello/:id', 'hello_controller.helloTo');
post('hello/:id', 'hello_controller.edit');

module.exports = router.routes