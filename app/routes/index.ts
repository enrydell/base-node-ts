// const modules = require('../../modules');
import * as modules from "../../modules";
const router = modules.router;

// Routing list
router.get('/', 'HelloController.getHello');
router.get('/hello', 'HelloController.index');
router.get('/hello/:id', 'HelloController.helloTo');
router.post('/hello/:id', 'HelloController.edit');
router.put('/hello/:id', 'HelloController.edit');

export const routes = router.routes;