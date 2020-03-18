import { loadControllers } from "./controllers_loader";

const controllers = loadControllers;
const loadedControllers = controllers();

let routes = new Object();

/**
 * HTTP Methods accepted
 */

function get(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    addRoute('GET', endpoint, controller, middleware);
};

function post(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    addRoute('POST', endpoint, controller, middleware);
};

function put(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    addRoute('PUT', endpoint, controller, middleware);
};

function patch(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    addRoute('PATCH', endpoint, controller, middleware);
};

function del(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    addRoute('DELETE', endpoint, controller, middleware);
};

function addRoute(type, endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`${type}:${endpoint}`] = {
        method: type,
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                if (endpoint != 'notFound') {
                    let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                    if(middlewareSucceeded.statusCode == 200) {
                        let requestedController = controller.split('.')[0];
                        let requestedAction = controller.split('.')[1];
                        if(loadedControllers[requestedController]) {
                            let requestedEndpoint = new (await import(`${loadedControllers[requestedController]}`))[requestedController]();
                            if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                                requestedEndpoint[requestedAction](req, res);
                                resolve();
                            } else {
                                reject({
                                    statusCode: 404,
                                    response: {
                                        message: 'Action not found'
                                    }
                                });
                            };
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Controller not found'
                                }
                            });
                        };
                    } else {
                        reject(middlewareSucceeded);
                    };
                } else {
                    controller(req, res);
                    resolve();
                };
            });
        },
    };
};

/**
 * Function to retrieve the requested route
 */

function getRoute(endpoint: any, req: any) {
    if (typeof(routes[endpoint]) !== 'undefined' && routes[endpoint].method == req.data.method) {
        return routes[endpoint];
    } else {
        let routeFound;
        for(let route in routes) {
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
        };
        return routeFound ? (routes[routeFound].method == req.data.method ? routes[routeFound] : routes['GET:notFound']) : routes['GET:notFound'];
    };
};

/**
 * Function that checks if the requested route exists
 */

function routeExists(endpoint: any, req: any) {
    if (typeof(routes[endpoint]) !== 'undefined') {
        if (routes[endpoint].method == req.data.method) {
            return true;
        } else {
            return false;
        };
    } else {
        let routeFound;
        for(let route in routes) {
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
        };
        return routeFound && routes[routeFound].method == req.data.method ? true : false;
    };
};

function checkEachPartOfRoute(req: any, partOfRoute: any, partOfEndpointRequested: any) {
    if (partOfRoute.startsWith(':')) {
        if (req !== null) {
            let needsToParse = false;
            if (req.data.params == '') needsToParse = true;
            if (!needsToParse) {
                // Attach the URL param to the params attribute
                req.data.params[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
            } else {
                let param = new Object();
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

get('notFound', (req: any, res: any) => {
    res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
}, undefined);

/**
 * Exporting the data
 */



export const router = {
    get,
    post,
    put,
    patch,
    del,
    getRoute,
    routeExists,
    routes
};