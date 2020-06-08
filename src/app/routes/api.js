const { router } = require("@base/router");

/**
 * Authentication endpoints
 */
router.post('/api/auth', 'AuthController.login');
router.del('/api/auth', 'AuthController.logout');

// Routing list
router.get('/api', 'UserController.getHello');
router.get('/api/perfil', 'UserController.profile');
router.del('/api/usuarios', 'UserController.deleteAll');
router.get('/api/usuarios', 'UserController.index');
router.get('/api/usuarios/:id', 'UserController.getUser');
router.post('/api/usuarios/novo', 'UserController.new');
router.put('/api/usuarios/:id', 'UserController.update');
router.del('/api/usuarios/:id', 'UserController.delete');

exports.routes = () => router.routes;