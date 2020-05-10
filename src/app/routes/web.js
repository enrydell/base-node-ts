const { router } = require('@base/router');

router.get('/', 'HomeController.index');

exports.routes = () => router.routes;