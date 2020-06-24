const router = require("@base/router");

const checkLogged = require('../middlewares/check_logged.middleware');

/**
 * Authentication endpoints
 */
router.post('/api/auth', 'AuthController.login');

// Routing list
router.get('/api', 'UserController.getHello');
router.get('/api/usuarios', 'UserController.index');
router.del('/api/usuarios', 'UserController.deleteAll');
router.get('/api/usuarios/:id', 'UserController.getUser');
router.post('/api/usuarios/novo', 'UserController.new');
router.put('/api/usuarios/:id', 'UserController.update');
router.del('/api/usuarios/:id', 'UserController.delete');

router.group(middlewares => {
  router.get('/api/perfil', ...middlewares, 'UserController.profile');
  router.del('/api/auth', ...middlewares, 'AuthController.logout');
}, checkLogged);