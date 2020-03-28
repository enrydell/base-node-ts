import { router } from "@base/router";

/**
 * Authentication is made throught
 * POST /auth to signin and
 * DELETE /auth to signout
 */

// Routing list
router.get('/', 'HelloController.getHello');
router.get('/hello', 'HelloController.index');
router.get('/hello/:id', 'HelloController.helloTo');
router.post('/hello/:id', 'HelloController.edit');
router.put('/hello/:id', 'HelloController.edit');

export const routes = () => router.routes;