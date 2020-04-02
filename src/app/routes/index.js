const { router } = require("@base/router");

/**
 * Authentication endpoints
 */
router.post('/auth', 'AuthController.login');
router.del('/auth', 'AuthController.logout');

// Routing list
router.get('/', 'UserController.getHello');
router.del('/usuarios', 'UserController.deleteAll');
router.get('/usuarios', 'UserController.index');
router.get('/usuarios/:id', 'UserController.getUser');
router.post('/usuarios/novo', 'UserController.new');
router.put('/usuarios/:id', 'UserController.update');
router.del('/usuarios/:id', 'UserController.delete');

exports.routes = () => router.routes;