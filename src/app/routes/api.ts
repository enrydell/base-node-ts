import router from "@base/router";

/**
 * Authentication endpoints
 */
router.post('/api/auth', 'Auth.login');

// Routing list
router.get('/api', 'User.getHello');
router.get('/api/usuarios', 'User.index');
router.delete('/api/usuarios', 'User.deleteAll');
router.get('/api/usuarios/:id', 'User.getUser');
router.post('/api/usuarios/novo', 'User.new');
router.put('/api/usuarios/:id', 'User.update');
router.delete('/api/usuarios/:id', 'User.delete');

router.group((middlewares: string[]) => {
  router.get('/api/perfil', ...middlewares, 'User.profile');
  router.delete('/api/auth', ...middlewares, 'Auth.logout');
}, 'CheckLogged');