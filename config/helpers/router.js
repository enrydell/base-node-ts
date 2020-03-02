function addRoute(endpoint, controller) {
    router.routes[endpoint] = (req, res) => {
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
    addRoute,
    getRoute,
    routeExists,
    routes: new Array()
};

addRoute('notFound', (_, res) => {
    res.status(404);
});

module.exports = router;