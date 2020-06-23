const { loadControllers } = require("../controllers_loader");
const { loadMiddlewares } = require('../middlewares_loader');

const loadedControllers = loadControllers();
const loadedMiddlewares = loadMiddlewares();

const routes = new Object();

const capitalize = s => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * HTTP Methods accepted
 */

function addRoute(type, endpoint, controller) {
  routes[`${type}:${endpoint}`] = {
    controllerChosen: controller,
    routingFunction: (req, res) => {
      if (typeof(controller) == 'string') {
        const requestedController = controller.split('.')[0];
        const requestedAction = controller.split('.')[1];
        let requestedControllerFile = loadedControllers[requestedController];

        for(const key in loadedControllers) {
          if(endpoint.indexOf(key.toLowerCase()) > -1) {
            requestedControllerFile = loadedControllers[key][requestedController];
          }
        }
        if (requestedControllerFile) {
          const requestedEndpoint = new (require(`${requestedControllerFile}`))[requestedController]();

          function runEndpoint() {
            if (requestedEndpoint && requestedEndpoint[requestedAction]) {
              return requestedEndpoint[requestedAction](req, res);
            } else {
              return {
                status: 404,
                response: {
                  message: 'Action not found'
                }
              };
            };
          }

          if (requestedEndpoint && requestedEndpoint.beforeAction) {
            const middlewares = [];
            // for (const key in requestedEndpoint.beforeAction) {
              // for (let index = 0; index < requestedEndpoint.beforeAction[key].length;) {
              //   if (requestedEndpoint.beforeAction[key][index] == requestedAction) {
              //     if (loadedMiddlewares[`${capitalize(key)}Middleware`]) {
              //       try {
              //         const response = (require(loadedMiddlewares[`${capitalize(key)}Middleware`]))[key](req, res, () => {
              //           console.log(index)
              //           index++;
              //         });
              //         if(response) return response;
              //       } catch (e) {
              //         return e;
              //       }
              //     } else {
              //       index++;
              //     }
              //   }
              // }
            // }
            for (const key in requestedEndpoint.beforeAction) {
              for (let index = 0; index < requestedEndpoint.beforeAction[key].length; index++) {
                if (requestedEndpoint.beforeAction[key][index] == requestedAction) {
                  middlewares.push((require(loadedMiddlewares[`${capitalize(key)}Middleware`]))[key]);
                }
              }
            }
            const middlewaresStack = middlewares.reduceRight((next, middleware) => fn => {
              return middleware(req, res, next);
            }, () => {
              return runEndpoint();
            });
            return middlewaresStack();
          } else {
            return runEndpoint();
          };
        } else {
          return {
            status: 404,
            response: {
              message: 'Controller not found'
            }
          };
        };
      } else {
        return controller(req, res);
      };
    },
  };
};

/**
 * This is for when adding the middleware through the routes file
 */
// function addRoute(type, endpoint, controller, middleware = () => {}) {
//   routes[`${type}:${endpoint}`] = {
//     controllerChosen: controller,
//     routingFunction: (req, res) => {
//       return new Promise( async (resolve,reject) => {
//         if (typeof(controller) == 'string') {
//           const middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
//           if(middlewareSucceeded.statusCode == 200) {
//             const requestedController = controller.split('.')[0];
//             const requestedAction = controller.split('.')[1];
//             if(loadedControllers[requestedController]) {
//               const requestedEndpoint = new (await require(`${loadedControllers[requestedController]}`))[requestedController]();
//               if (requestedEndpoint && requestedEndpoint[requestedAction]) {
//                 requestedEndpoint[requestedAction](req, res);
//                 return resolve();
//               } else {
//                 return reject({
//                   statusCode: 404,
//                   response: {
//                     message: 'Action not found'
//                   }
//                 });
//               };
//             } else {
//               return reject({
//                 statusCode: 404,
//                 response: {
//                   message: 'Controller not found'
//                 }
//               });
//             };
//           } else {
//             return reject(middlewareSucceeded);
//           };
//         } else {
//           controller(req, res);
//           return resolve();
//         };
//       });
//     },
//   };
// };

function get(endpoint, controller) {
  addRoute('GET', endpoint, controller);
};

function post(endpoint, controller) {
  addRoute('POST', endpoint, controller);
};

function put(endpoint, controller) {
  addRoute('PUT', endpoint, controller);
};

function patch(endpoint, controller) {
  addRoute('PATCH', endpoint, controller);
};

function del(endpoint, controller) {
  addRoute('DELETE', endpoint, controller);
};

/**
 * Function to retrieve the requested route
 */

function checkEachPartOfRoute(req, partOfRoute, partOfEndpointRequested) {
  if (partOfRoute.startsWith(':')) {
    if (req !== null) {
      let needsToParse = false;
      if (req.params == '') needsToParse = true;
      if (!needsToParse) {

        // Attach the URL param to the urlParams attribute
        req.urlParams[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;

      } else {
        const param = new Object();
        param[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
        req.urlParams = param;
      };
    };
    return true;
  } else if(partOfRoute == partOfEndpointRequested) {
    return true;
  } else {
    return false;
  };
};

function getRoute(endpoint, req) {
  if (routes[endpoint] && endpoint.split(':')[0] == req.method) {
    return routes[endpoint];
  } else {
    let routeFound;
    for(const route in routes) {
      const routeSplitted = route.split('/');
      const endpointSplitted = endpoint.split('/');
      if (routeSplitted.length == endpointSplitted.length) {
        for (let i = 0; i < routeSplitted.length; i++) {
          const tested = checkEachPartOfRoute(req, routeSplitted[i], endpointSplitted[i]);
          if(!tested) {
            break;
          } else if(i == routeSplitted.length - 1) {
            routeFound = route;
          };
        };
      };
    };
    return routeFound ? (endpoint.split(':')[0] == req.method ? routes[routeFound] : routes['GET:notFound']) : routes['GET:notFound'];
  };
};

/**
 * Function that checks if the requested route exists
 */

function routeExists(endpoint, req) {
  if (routes[endpoint]) {
    if (endpoint.split(':')[0] == req.method) {
      return true;
    } else {
      return false;
    };
  } else {
    let routeFound;
    for(const route in routes) {
      const routeSplitted = route.split('/');
      const endpointSplitted = endpoint.split('/');
      if (routeSplitted.length == endpointSplitted.length) {
        for (let i = 0; i < routeSplitted.length; i++) {
          const tested = checkEachPartOfRoute(null, routeSplitted[i], endpointSplitted[i]);
          if(!tested) {
            break;
          } else if(i == routeSplitted.length - 1) {
            routeFound = route;
          };
        };
      };
    };
    return routeFound && endpoint.split(':')[0] == req.method ? true : false;
  };
};

/**
 * Auto-route if no other is found
 */

get('notFound', (req, res) => {
  res.status(404).json({ message: `${req.method} /${req.path} Not Found` });
});

/**
 * Exporting the data
 */

exports.router = {
  get,
  post,
  put,
  patch,
  del,
  getRoute,
  routeExists,
  routes
};