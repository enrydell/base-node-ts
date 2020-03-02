function addRoute(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        return new Promise((resolve,reject) => {
            controller(req, res);
            resolve(`${endpoint}Controller.${endpoint.split('/')[1] || 'index'}`);
        });
    };
};

let router = {
    addRoute,
    routes: new Array()
};

router.addRoute('notFound', (req, res) => {
    res.status(404);
});

module.exports = router;