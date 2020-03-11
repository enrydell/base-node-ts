const router = require('../../config/modules/router');
// const { root, get, post, put, patch, del } = router

// Routing list
router.root('hello_controller.getHello');
router.get('hello', 'hello_controller.index');
router.get('hello/:id', 'hello_controller.helloTo');
router.post('hello/:id', 'hello_controller.edit');
router.put('hello/:id', 'hello_controller.edit');

module.exports = router.routes