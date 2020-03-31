import { router } from "@base/router";

/**
 * Authentication is made throught
 * POST /auth to signin and
 * DELETE /auth to signout
 */

// Routing list
router.get('/', 'UserController.getHello');
router.del('/usuarios', 'UserController.deleteAll');
router.get('/usuarios', 'UserController.index');
router.get('/usuarios/:id', 'UserController.getUser');
router.post('/usuarios/novo', 'UserController.new');
router.put('/usuarios/:id', 'UserController.update');
router.del('/usuarios/:id', 'UserController.delete');

export const routes = () => router.routes;