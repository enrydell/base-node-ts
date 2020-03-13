const modules = require('../../modules');
const router = modules.router();

// Routing list
router.get('/', 'hello_controller.getHello');
router.get('/hello', 'hello_controller.index');
router.get('/hello/:id', 'hello_controller.helloTo');
router.post('/hello/:id', 'hello_controller.edit');
router.put('/hello/:id', 'hello_controller.edit');

module.exports = router.routes