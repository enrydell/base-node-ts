const fs = require('fs');
const path = require('path');

let routes = new Array()

/**
 * HTTP Methods accepted
 */

function root(controller, middleware = (req, res) => {}) {
    routes[`GET:`] = {
        method: 'GET',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                        let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                        if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                            requestedEndpoint[requestedAction](req, res);
                            resolve();
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Action not found'
                                }
                            })
                        };
                    } else {
                        reject({
                            statusCode: 404,
                            response: {
                                message: 'Controller not found'
                            }
                        })
                    };
                } else {
                    reject(middlewareSucceeded);
                };
            });
        }
    };
};

function get(endpoint, controller, middleware = (req, res) => {}) {
    routes[`GET:${endpoint}`] = {
        method: 'GET',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                if (endpoint != 'notFound') {
                    let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                    if(middlewareSucceeded.statusCode == 200) {
                        let requestedController = controller.split('.')[0];
                        let requestedAction = controller.split('.')[1];
                        if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                            let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                            if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                                requestedEndpoint[requestedAction](req, res);
                                resolve();
                            } else {
                                reject({
                                    statusCode: 404,
                                    response: {
                                        message: 'Action not found'
                                    }
                                })
                            };
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Controller not found'
                                }
                            })
                        };
                    } else {
                        reject(middlewareSucceeded);
                    };
                } else {
                    controller(req, res);
                    resolve();
                };
            });
        }
    };
};

function post(endpoint, controller, middleware = (req, res) => {}) {
    routes[`POST:${endpoint}`] = {
        method: 'POST',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                        let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                        if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                            requestedEndpoint[requestedAction](req, res);
                            resolve();
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Action not found'
                                }
                            })
                        };
                    } else {
                        reject({
                            statusCode: 404,
                            response: {
                                message: 'Controller not found'
                            }
                        })
                    };
                } else {
                    reject(middlewareSucceeded);
                };
            });
        }
    };
};

function put(endpoint, controller, middleware = (req, res) => {}) {
    routes[`PUT:${endpoint}`] = {
        method: 'PUT',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                        let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                        if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                            requestedEndpoint[requestedAction](req, res);
                            resolve();
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Action not found'
                                }
                            })
                        };
                    } else {
                        reject({
                            statusCode: 404,
                            response: {
                                message: 'Controller not found'
                            }
                        })
                    };
                } else {
                    reject(middlewareSucceeded);
                };
            });
        }
    };
};

function patch(endpoint, controller, middleware = (req, res) => {}) {
    routes[`PATCH:${endpoint}`] = {
        method: 'PATCH',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                        let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                        if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                            requestedEndpoint[requestedAction](req, res);
                            resolve();
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Action not found'
                                }
                            })
                        };
                    } else {
                        reject({
                            statusCode: 404,
                            response: {
                                message: 'Controller not found'
                            }
                        })
                    };
                } else {
                    reject(middlewareSucceeded);
                };
            });
        }
    };
};

function del(endpoint, controller, middleware = (req, res) => {}) {
    routes[`DELETE:${endpoint}`] = {
        method: 'DELETE',
        controllerChosen: controller,
        routingFunction: (req, res) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = await middleware(req, res) || { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    if(fs.existsSync(path.join(__dirname, `../../app/controllers/${requestedController}.js`))) {
                        let requestedEndpoint = require(`../../app/controllers/${requestedController}`);
                        if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                            requestedEndpoint[requestedAction](req, res);
                            resolve();
                        } else {
                            reject({
                                statusCode: 404,
                                response: {
                                    message: 'Action not found'
                                }
                            })
                        };
                    } else {
                        reject({
                            statusCode: 404,
                            response: {
                                message: 'Controller not found'
                            }
                        })
                    };
                } else {
                    reject(middlewareSucceeded);
                };
            });
        }
    };
};

/**
 * Function to retrieve the requested route
 */

function getRoute(endpoint, req) {
    if (typeof(routes[endpoint]) !== 'undefined' && routes[endpoint].method == req.data.method) {
        return routes[endpoint];
    } else {
        let routeFound;
        for(route in routes) {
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

function routeExists(endpoint, req) {
    if (typeof(routes[endpoint]) !== 'undefined') {
        if (routes[endpoint].method == req.data.method) {
            return true;
        } else {
            return false;
        };
    } else {
        let routeFound;
        for(route in routes) {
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

get('notFound', (req, res) => {
    res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
});

/**
 * Exporting the data
 */

module.exports = {
    root,
    get,
    post,
    put,
    patch,
    del,
    getRoute,
    routeExists,
    routes: () => {
        return routes;
    }
};