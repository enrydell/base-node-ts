const { parse } = require("url");
const { StringDecoder } = require("string_decoder");
const { router } = require("../router");
const { logs } = require("../logs");
const { hash, status, json, header, isObjectEmpty, UUID } = require("../helpers");
const { environment } = require('@config/environments');

async function hashAllPasswords(json) {
  for (const key in json) {
    if (key.toString().includes('password')) {
      json['unhashedPassword'] = json[key];
      json['password'] = await hash(json[key]);
    } else if (typeof(json[key]) == 'object') {
      await hashAllPasswords(json[key]);
    };
  }
};

const prevLogFunction = console.log;

function customizeConsoleLogging() {
  // Create local variable which is bound to the log function of console.
  var olog = prevLogFunction.bind(this);  
  
  // Override the log method (proxy the log method).  
  // This is the code which captures the console.log.  
  // All console.log will be passing through this log function
  console.log = function() {
    // Loop through all arguments to console.log
    for(var i = 0; i < arguments.length; i++){   
      if(this.data) {
        if(typeof(arguments[i]) == 'string' && (arguments[i].includes(this.data.id) || arguments[i].includes('MongoDB'))) {
          olog(arguments[i]);
        } else {
          if(environment.envType == 'development') {
            olog(logs.logWarningDatesMessages(new Date()), `[${this.data.id}]`, arguments[i]);
          } else {
            olog(`[${this.data.id}]`, arguments[i]);
          }
        }
      } else {
        olog(arguments[i]);
      }
    }
  };
}

exports.processRequest = function(req, res) {   
  res.req = req;
  req.res = res;
   
  // Get when the request was recieved
  const date = new Date();

  // Get the HTTP Headers
  // const headers = req.headers;

  // Get the IP Address
  const ip = req.connection.remoteAddress;

  // Get the URL
  const parsedUrl = parse(req.url, true);

  // Get the HTTP style
  const protocol = parsedUrl.protocol == null ? 'HTTP' : parsedUrl.protocol;

  // Get the HTTP Verb
  let method = req.method.toUpperCase();

  // Get the Origin
  const origin = parsedUrl.host == null ? 'localhost' : parsedUrl.host;

  // Get the endpoint
  const path = parsedUrl.pathname != null ? parsedUrl.pathname.replace(/^\/+|\/+$/g, '') : '';

  // Get the Query
  const query = parsedUrl.query;

  // Get the Payload - Body -, if there's any
  const paramsDecoder = new StringDecoder('utf-8');
  let paramsAsString = '';
  req.on('data', data => {
    if (method != 'GET') paramsAsString += paramsDecoder.write(data);
  });

  // Add some helper functions to the Response object
  res['status'] = status;
  res['json'] = json;
  res['header'] = header;

  // When the request is fully received
  req.on('end', () => {
    paramsAsString += paramsDecoder.end();

    // Convert the params to a JSON
    let params;
    if (paramsAsString != '') {
      params = JSON.parse(paramsAsString);
    } else {
      params = {};
    };

    // Attach the query to the params object
    for (const entry in query) {
      params[entry] = query[entry];
    };

    /**
     *  Check if there's any _method param to update the
     *  HTTP Method of the request
     */
    for (const param in params) {
      if (param == '_method' && method == 'POST') method = params[param].toUpperCase();
    }

    delete params['_method'];

    // Generate request ID
    let id;
    if (req.headers['X-Request-Id']) {
      id = req.headers['X-Request-Id'];
    } else {
      id = UUID();
    }

    /**
     * The Helper.isValid method takes a plain text string and a hash to check if the string is valid against the hash,
     * so it is no longer needed to hash them in advance
     */
    // await hashAllPasswords(params);

    // Build the Data object to send to the controller
    const data = {
      id,
      date,
      protocol,
      method,
      origin,
      path,
      ip
    };

    // Add the parsed infos of the request to the request
    // req.data = data;

    // Attach the data object onto the req object
    for (const key in data) {
      req[key] = data[key];
    }

    // Add the object that will hold URL Params
    req.urlParams = {};

    // Append the params object
    req.params = params;

    // Get the right controller
    const controllerExists = router.routeExists(`${method}:/${path}`, req);
    const chosenRoute = router.getRoute(`${method}:/${path}`, req);
    const controllerChosen = chosenRoute.controllerChosen;

    // Append controller
    req.controllerChosen = controllerChosen;

    customizeConsoleLogging();

    // Logs the request that is been received
    logs.entryRequest(req);

    // Logs the processing and run the route
    controllerExists ? logs.processingByControler(req) : logs.controllerNotFound(req);
    if (controllerExists && !isObjectEmpty(req.params)) logs.displayParameters(req);
    const result = chosenRoute.routingFunction(req, res)
    // .catch(err => {
    //   if (err) res.status(err.status).json(err.response);
    // });
    if (result) res.status(result.status).json(result.response);
    // await logs.finishedProcessing(res.statusCode, req);
  });
};