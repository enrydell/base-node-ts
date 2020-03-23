import { router } from "@base/router";

// Routing list
router.get('/', 'HelloController.getHello');
router.get('/hello', 'HelloController.index');
router.get('/hello/:id', 'HelloController.helloTo');
router.post('/hello/:id', 'HelloController.edit');
router.put('/hello/:id', 'HelloController.edit');
router.post('/login', 'LoginController.login');

export const routes = () => router.routes;