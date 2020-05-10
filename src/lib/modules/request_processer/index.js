const { parse } = require("url");
const { StringDecoder } = require("string_decoder");
const { router } = require("../router");
const { logs } = require("../logs");
const { hash, status, json, isObjectEmpty } = require("../helpers");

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

exports.processRequest = async function(req, res) {    
  // Get when the request was recieved
  const date = new Date();

  // Get the HTTP Headers
  const headers = req.headers;

  // Get the URL
  const parsedUrl = parse(req.url, true);

  // Get the HTTP style
  const httpMethod = parsedUrl.protocol == null ? 'HTTP' : parsedUrl.protocol;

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

  // When the request is fully received
  req.on('end', async () => {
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

    /**
     * The Helper.isValid method takes a plain text string and a hash to check if the string is valid against the hash,
     * so it is no longer needed to hash them in advance
     */
    // await hashAllPasswords(params);

    // Build the Data object to send to the controller
    const data = {
      date,
      httpMethod,
      method,
      origin,
      headers,
      path
    };

    // Add the parsed infos of the request to the request
    req.data = data;

    // Add the object that will hold URL Params
    req.urlParams = {};

    // Append the params object
    req.params = params;

    // Logs the request that is been received
    logs.entryRequest(data);

    // Get the right controller
    const controllerExists = router.routeExists(`${req.data.method}:/${path}`, req);
    const chosenRoute = router.getRoute(`${req.data.method}:/${path}`, req);
    const controllerChosen = chosenRoute.controllerChosen;

    // Logs the processing and run the route
    await controllerExists ? logs.processingByControler(`${controllerChosen}`) : logs.controllerNotFound();
    if (controllerExists && !isObjectEmpty(data.params)) await logs.displayParameters(data);
    await chosenRoute.routingFunction(req, res).catch(err => {
      if (err) res.status(err.statusCode).json(err.response);
    });
    await logs.finishedProcessing(res.statusCode, data);
  });
};