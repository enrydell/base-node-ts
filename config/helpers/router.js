function get(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'GET') return res.status(400).json({ message: 'This endpoint does not allow this HTTP verb'})
        return new Promise( async (resolve,reject) => {
            await controller(req, res);
            await resolve();
        });
    };
};

function post(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'POST') return res.status(400).json({ message: 'This endpoint does not allow this HTTP verb'})
        return new Promise( async (resolve,reject) => {
            await controller(req, res);
            await resolve();
        });
    };
};

function put(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'PUT') return res.status(400).json({ message: 'This endpoint does not allow this HTTP verb'})
        return new Promise( async (resolve,reject) => {
            await controller(req, res);
            await resolve();
        });
    };
};

function patch(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'PATCH') return res.status(400).json({ message: 'This endpoint does not allow this HTTP verb'})
        return new Promise( async (resolve,reject) => {
            await controller(req, res);
            await resolve();
        });
    };
};

function del(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'DELETE') return res.status(400).json({ message: 'This endpoint does not allow this HTTP verb'})
        return new Promise( async (resolve,reject) => {
            await controller(req, res);
            await resolve();
        });
    };
};

function getRoute(endpoint, req) {
    if (typeof(router.routes[endpoint]) !== 'undefined') {
        return router.routes[endpoint]
    } else {
        let routeFound;
        for(route in router.routes) {
            let routeSplitted = route.split('/');
            let endpointSplitted = endpoint.split('/');
            if (routeSplitted.length == endpointSplitted.length) {
                for (let i = 0; i < routeSplitted.length; i++) {
                    let tested = checkEachPartOfRoute(req, routeSplitted[i], endpointSplitted[i]);
                    if(!tested) {
                        break;
                    } else if(i == routeSplitted.length - 1) {
                        routeFound = route;
                    };
                };
            };
        }
        return routeFound ? router.routes[routeFound] : router.routes['notFound'];
    };
};

function routeExists(endpoint) {
    if (typeof(router.routes[endpoint]) !== 'undefined') {
        return true
    } else {
        let routeFound;
        for(route in router.routes) {
            let routeSplitted = route.split('/');
            let endpointSplitted = endpoint.split('/');
            if (routeSplitted.length == endpointSplitted.length) {
                for (let i = 0; i < routeSplitted.length; i++) {
                    let tested = checkEachPartOfRoute(null, routeSplitted[i], endpointSplitted[i]);
                    if(!tested) {
                        break;
                    } else if(i == routeSplitted.length - 1) {
                        routeFound = route;
                    };
                };
            };
        }
        return routeFound ? true : false;
    };
};

function checkEachPartOfRoute(req, partOfRoute, partOfEndpointRequested) {
    if (partOfRoute.startsWith(':')) {
        if (req !== null) {
            needsToParse = false
            if (req.data.params == '') needsToParse = true;
            if (!needsToParse) {
                req.data.params[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
            } else {
                param = {};
                param[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
                req.data.params = param;
            };
        };
        return true;
    } else if(partOfRoute == partOfEndpointRequested) {
        return true;
    } else {
        return false;
    };
};

let router = {
    get,
    post,
    put,
    patch,
    del,
    getRoute,
    routeExists,
    routes: new Array()
};

get('notFound', (_, res) => {
    res.status(404);
});

module.exports = router;