import router from "@base/router";

import checkLogged from '../middlewares/check_logged.middleware';

import auth from '@app/controllers/api/auth.controller';
import user from '@app/controllers/api/user.controller';

// console.log(auth.constructor.name);

// console.log(auth.login.name);

/**
 * Authentication endpoints
 */
// router.post('/api/auth', 'AuthController.login');
router.post('/api/auth', auth.login);

// Routing list
router.get('/api', user.getHello);
router.get('/api/usuarios', user.index);
router.del('/api/usuarios', user.deleteAll);
router.get('/api/usuarios/:id', user.getUser);
router.post('/api/usuarios/novo', user.new);
router.put('/api/usuarios/:id', user.update);
router.del('/api/usuarios/:id', user.delete);

router.get('/api/oi', function(req: any, res: any) {
  res.json({ message: 'oi' });
});

router.group((middlewares: Function[]) => {
  router.get('/api/perfil', ...middlewares, user.profile);
  router.del('/api/auth', ...middlewares, auth.logout);
}, checkLogged);