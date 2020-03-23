import { loadControllers } from "./controllers_loader";

const controllers = loadControllers;
const loadedControllers = controllers();

const routes = new Object();

/**
 * HTTP Methods accepted
 */

function addRoute(type, endpoint: string, controller: string | Function) {
  routes[`${type}:${endpoint}`] = {
    controllerChosen: controller,
    routingFunction: (req: any, res: any) => {
      return new Promise( async (resolve,reject) => {
        if (typeof(controller) == 'string') {
          const requestedController = controller.split('.')[0];
          const requestedAction = controller.split('.')[1];
          if (loadedControllers[requestedController]) {
            const requestedEndpoint = new (await import(`${loadedControllers[requestedController]}`))[requestedController]();
            let middlewareSucceeded = { statusCode: 200, response: {} };
            if (requestedEndpoint && requestedEndpoint.beforeAction) {
              for (let key in requestedEndpoint.beforeAction) {
                for (let index = 0; index < requestedEndpoint.beforeAction[key].length; index++) {
                  if (requestedEndpoint.beforeAction[key][index] == requestedAction) {
                    middlewareSucceeded = await requestedEndpoint[key]()
                    if (middlewareSucceeded.statusCode >= 400) {
                      return reject(middlewareSucceeded);
                    }
                  }
                }
              }
            };
              if (requestedEndpoint && requestedEndpoint[requestedAction]) {
                requestedEndpoint[requestedAction](req, res);
                return resolve();
              } else {
                return reject({
                  statusCode: 404,
                  response: {
                    message: 'Action not found'
                  }
                });
              };
          } else {
            return reject({
              statusCode: 404,
              response: {
                message: 'Controller not found'
              }
            });
          };
        } else {
          controller(req, res);
          return resolve();
        };
      });
    },
  };
};

/**
 * This is for when adding the middleware through the routes file
 */
// function addRoute(type, endpoint: string, controller: string | Function, middleware?: (req: any, res: any) => Promise<any>) {
//   routes[`${type}:${endpoint}`] = {
//     controllerChosen: controller,
//     routingFunction: (req: any, res: any) => {
//       return new Promise( async (resolve,reject) => {
//         if (typeof(controller) == 'string') {
//           const middlewareSucceeded = middleware ? await middleware(req, res) : { statusCode: 200, response: {} };
//           if(middlewareSucceeded.statusCode == 200) {
//             const requestedController = controller.split('.')[0];
//             const requestedAction = controller.split('.')[1];
//             if(loadedControllers[requestedController]) {
//               const requestedEndpoint = new (await import(`${loadedControllers[requestedController]}`))[requestedController]();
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

// middleware?: (req: any, res: any) => Promise<any>

function get(endpoint: any, controller: any) {
  addRoute('GET', endpoint, controller);
};

function post(endpoint: any, controller: any) {
  addRoute('POST', endpoint, controller);
};

function put(endpoint: any, controller: any) {
  addRoute('PUT', endpoint, controller);
};

function patch(endpoint: any, controller: any) {
  addRoute('PATCH', endpoint, controller);
};

function del(endpoint: any, controller: any) {
  addRoute('DELETE', endpoint, controller);
};

/**
 * Function to retrieve the requested route
 */

function checkEachPartOfRoute(req: any, partOfRoute: any, partOfEndpointRequested: any) {
  if (partOfRoute.startsWith(':')) {
    if (req !== null) {
      let needsToParse = false;
      if (req.data.params == '') needsToParse = true;
      if (!needsToParse) {
        // Attach the URL param to the params attribute
        req.data.params[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
      } else {
        const param = new Object();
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

function getRoute(endpoint: any, req: any) {
  // if (typeof(routes[endpoint]) !== 'undefined' && routes[endpoint].method == req.data.method) {
  if (routes[endpoint] && endpoint.split(':')[0] == req.data.method) {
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
    return routeFound ? (endpoint.split(':')[0] == req.data.method ? routes[routeFound] : routes['GET:notFound']) : routes['GET:notFound'];
  };
};

/**
 * Function that checks if the requested route exists
 */

function routeExists(endpoint: any, req: any) {
  if (routes[endpoint]) {
    if (endpoint.split(':')[0] == req.data.method) {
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
    return routeFound && endpoint.split(':')[0] == req.data.method ? true : false;
  };
};

/**
 * Auto-route if no other is found
 */

get('notFound', (req: any, res: any) => {
  res.status(404).json({ message: `${req.data.method} /${req.data.path} Not Found` });
});

/**
 * Authentication endpoints
 */
post('/auth', 'AuthController.login');
del('/auth', 'AuthController.logout');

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