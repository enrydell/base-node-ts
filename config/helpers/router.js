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

module.exports = router;

/**
 * HTTP Methods accepted
 */

function get(endpoint, controller, middleware = (req, res) => {}) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'GET') {
            return res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
        };
        return new Promise( async (resolve,reject) => {
            let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
            if(middlewareSucceeded.statusCode == 200) {
                await controller(req, res);
                await resolve();
            } else {
                reject(middlewareSucceeded);
            };
        });
    };
};

function post(endpoint, controller, middleware = (req, res) => {}) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'POST') {
            return res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
        };
        return new Promise( async (resolve,reject) => {
            let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
            if(middlewareSucceeded.statusCode == 200) {
                await controller(req, res);
                await resolve();
            } else {
                reject(middlewareSucceeded);
            };
        });
    };
};

function put(endpoint, controller, middleware = (req, res) => {}) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'PUT') {
            return res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
        };
        return new Promise( async (resolve,reject) => {
            let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
            if(middlewareSucceeded.statusCode == 200) {
                await controller(req, res);
                await resolve();
            } else {
                reject(middlewareSucceeded);
            };
        });
    };
};

function patch(endpoint, controller, middleware = (req, res) => {}) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'PATCH') {
            return res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
        };
        return new Promise( async (resolve,reject) => {
            let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
            if(middlewareSucceeded.statusCode == 200) {
                await controller(req, res);
                await resolve();
            } else {
                reject(middlewareSucceeded);
            };
        });
    };
};

function del(endpoint, controller, middleware = (req, res) => {}) {
    router.routes[endpoint] = (req, res) => {
        if(req.data.method != 'DELETE') {
            return res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
        };
        return new Promise( async (resolve,reject) => {
            let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
            if(middlewareSucceeded.statusCode == 200) {
                await controller(req, res);
                await resolve();
            } else {
                reject(middlewareSucceeded);
            };
        });
    };
};

/**
 * Function to retrieve the requested route
 */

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

/**
 * Function that checks if the requested route exists
 */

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
                // Attach the URL param to the params attribute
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

/**
 * Auto-route if no other is found
 */

get('notFound', (_, res) => {
    res.status(404).json();
});