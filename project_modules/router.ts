// const fs = require('fs');
// const path = require('path');
// const modules = require('../modules');

// import { readdirSync } from "fs";
// import { join } from "path";

// const controllers = modules.loadControllers();

import * as modules from "../modules";

console.log(modules)
const controllers = modules.loadControllers;
const loadedControllers = controllers();

let routes = new Object();

/**
 * HTTP Methods accepted
 */

function get(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`GET:${endpoint}`] = {
        method: 'GET',
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                if (endpoint != 'notFound') {
                    let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                    if(middlewareSucceeded.statusCode == 200) {
                        let requestedController = controller.split('.')[0];
                        let requestedAction = controller.split('.')[1];
                        // if(fs.existsSync(path.join(__dirname, `../app/controllers/${requestedController}.js`))) {
                            // let requestedEndpoint = require(`../app/controllers/${requestedController}`);
                        if(loadedControllers[requestedController]) {
                            let requestedEndpoint = require(`${loadedControllers[requestedController]}`);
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

function post(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`POST:${endpoint}`] = {
        method: 'POST',
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    // if(fs.existsSync(path.join(__dirname, `../app/controllers/${requestedController}.js`))) {
                    //     let requestedEndpoint = require(`../app/controllers/${requestedController}`);
                    if(loadedControllers[requestedController]) {
                        let requestedEndpoint = require(`${loadedControllers[requestedController]}`);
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

function put(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`PUT:${endpoint}`] = {
        method: 'PUT',
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    // if(fs.existsSync(path.join(__dirname, `../app/controllers/${requestedController}.js`))) {
                    //     let requestedEndpoint = require(`../app/controllers/${requestedController}`);
                    if(loadedControllers[requestedController]) {
                        let requestedEndpoint = require(`${loadedControllers[requestedController]}`);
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

function patch(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`PATCH:${endpoint}`] = {
        method: 'PATCH',
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    // if(fs.existsSync(path.join(__dirname, `../app/controllers/${requestedController}.js`))) {
                    //     let requestedEndpoint = require(`../app/controllers/${requestedController}`);
                    if(loadedControllers[requestedController]) {
                        let requestedEndpoint = require(`${loadedControllers[requestedController]}`);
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

function del(endpoint: any, controller: any, middleware?: (req: any, res: any) => Promise<any>) {
    routes[`DELETE:${endpoint}`] = {
        method: 'DELETE',
        controllerChosen: controller,
        routingFunction: (req: any, res: any) => {
            return new Promise( async (resolve,reject) => {
                let middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
                if(middlewareSucceeded.statusCode == 200) {
                    let requestedController = controller.split('.')[0];
                    let requestedAction = controller.split('.')[1];
                    // if(fs.existsSync(path.join(__dirname, `../app/controllers/${requestedController}.js`))) {
                    //     let requestedEndpoint = require(`../app/controllers/${requestedController}`);
                    if(loadedControllers[requestedController]) {
                        let requestedEndpoint = require(`${loadedControllers[requestedController]}`);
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
            let needsToParse = false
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

const router = {
    get,
    post,
    put,
    patch,
    del,
    getRoute,
    routeExists,
    routes
};

export {
    router
};