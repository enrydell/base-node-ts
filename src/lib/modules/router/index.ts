import { Request, Response } from '../typings';

// const { loadControllers } = require("../controllers_loader");
// const loadedControllers = loadControllers();

const routes: Object = {};
const middlewares: Function[] = [];

/**
 * HTTP Methods accepted
 */

function addRoute(type: string, endpoint: string, ...handlers: Function[]) {
  const controller = handlers[handlers.length - 1];
  handlers.pop();
  handlers = [...middlewares, ...handlers];
  routes[`${type}:${endpoint}`] = {
    controllerChosen: controller,
    endpointMiddlewares: handlers,
    routingFunction: function(req: Request, res: Response) {
      const middlewaresStack = this.endpointMiddlewares.reduceRight((next: Function, middleware: Function) => async (fn: Function) => {
        try {
          await middleware(req, res, next);
        } catch(e) {
          console.log.bind(req)(e);
          res.status(500).json({ message: 'Internal Error' });
        }
      }, async () => {
        try {
          await controller(req, res);
        } catch(e) {
          console.log.bind(req)(e);
          res.status(500).json({ message: 'Internal Error' });
        }
      });
      middlewaresStack();
      // if (typeof(controller) == 'string') {
      //   const requestedController = controller.split('.')[0];
      //   const requestedAction = controller.split('.')[1];
      //   let requestedControllerFile = loadedControllers[requestedController];

      //   for(const key in loadedControllers) {
      //     if(endpoint.indexOf(key.toLowerCase()) > -1) {
      //       requestedControllerFile = loadedControllers[key][requestedController];
      //     }
      //   }
      //   if (requestedControllerFile) {
      //     const requestedEndpoint = require(`${requestedControllerFile}`);

      //     function runEndpoint() {
      //       if (requestedEndpoint && requestedEndpoint[requestedAction]) {
      //         return requestedEndpoint[requestedAction](req, res);
      //       } else {
      //         return {
      //           status: 404,
      //           response: {
      //             message: 'Action not found'
      //           }
      //         };
      //       };
      //     }

      //     const middlewaresStack = this.endpointMiddlewares.reduceRight((next, middleware) => fn => {
      //       return middleware(req, res, next);
      //     }, () => {
      //       return runEndpoint();
      //     });
      //     return middlewaresStack();
      //   } else {
      //     return {
      //       status: 404,
      //       response: {
      //         message: 'Controller not found'
      //       }
      //     };
      //   };
      // } else {
      //   return controller(req, res);
      // };
    },
  };
};

function get(endpoint: string, ...handlers: Function[]) {
  addRoute('GET', endpoint, ...handlers);
};

function post(endpoint: string, ...handlers: Function[]) {
  addRoute('POST', endpoint, ...handlers);
};

function put(endpoint: string, ...handlers: Function[]) {
  addRoute('PUT', endpoint, ...handlers);
};

function patch(endpoint: string, ...handlers: Function[]) {
  addRoute('PATCH', endpoint, ...handlers);
};

function del(endpoint: string, ...handlers: Function[]) {
  addRoute('DELETE', endpoint, ...handlers);
};

/**
 * Function to retrieve the requested route
 */

function checkEachPartOfRoute(req: Request | null, partOfRoute: string, partOfEndpointRequested: string) {
  if (partOfRoute.startsWith(':')) {
    if (req !== null) {
      // let needsToParse = false;
      // if (req.params == '') needsToParse = true;
      // if (!needsToParse) {

        // Attach the URL param to the urlParams attribute
        req.urlParams[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;

      // } else {
      //   const param = new Object();
      //   param[partOfRoute.replace(/:/, '')] = partOfEndpointRequested;
      //   req.urlParams = param;
      // };
    };
    return true;
  } else if(partOfRoute == partOfEndpointRequested) {
    return true;
  } else {
    return false;
  };
};

function getRoute(endpoint: string, req: Request) {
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

function routeExists(endpoint: string, req: Request) {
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

get('notFound', (req: Request, res: Response) => {
  res.status(404).json({ message: `${req.method} /${req.path} Not Found` });
});

/**
 * Functions to manipulate the middlewares pipeline
 */
function use(...middleware: Function[]) {
  middlewares.concat(middleware);
}

function group(endpoints: Function, ...middleware: Function[]) {
  endpoints(middleware);
}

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
  routes,
  use,
  group
}

export default router;