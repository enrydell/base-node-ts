import { parse } from "url";
import { StringDecoder } from "string_decoder";
import { router } from "./router";
import { logs } from "./logs";
import { helpers } from "./helpers";
import { isObjectEmpty } from '@config/prototypes'

// const capitalize = (s) => {
//     if (typeof s !== 'string') return '';
//     return s.charAt(0).toUpperCase() + s.slice(1);
// };

// const capitalizeBetweenUnderscore = (s) => {
//     let allCapitalized = s.split('_').map(entry => {
//         return capitalize(entry);
//     });
//     return allCapitalized.join('');
// };

function hashAllPasswords(json: object) {
  for (const key in json) {
    if (key.toString().includes('password')) {
      json['unhashedPassword'] = json[key];
      json['password'] = helpers.hash(json[key]);
    } else if (typeof(json[key]) == 'object') {
      hashAllPasswords(json[key]);
    };
  }
};

export async function processRequest(req: Record<string, any>, res: Record<string, any>) {    
  // Get when the request was recieved
  const date = new Date();

  // Get the HTTP Headers
  const headers = req.headers;

  // Get the URL
  const parsedUrl = parse(req.url, true);

  // Get the HTTP style
  const httpMethod = parsedUrl.protocol == null ? 'HTTP' : parsedUrl.protocol;

  // Get the HTTP Verb
  const method = req.method.toUpperCase();

  // Get the Origin
  const origin = parsedUrl.host == null ? 'localhost' : parsedUrl.host;

  // Get the endpoint
  const path = parsedUrl.pathname != null ? parsedUrl.pathname.replace(/^\/+|\/+$/g, '') : '';

  // Get the Query
  const query = parsedUrl.query;

  // Get the Payload - Body -, if there's any
  const paramsDecoder = new StringDecoder('utf-8');
  let paramsAsString = '';
  req.on('data', (data: any) => {
    if (method != 'GET') paramsAsString += paramsDecoder.write(data);
  });

  // Add some helper functions to the Response object
  res['status'] = helpers['status'];
  res['json'] = helpers['json'];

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

    hashAllPasswords(params);

    // Build the Data object to send to the controller
    const data = {
      date,
      httpMethod,
      method,
      origin,
      headers,
      path,
      params
    };

    // Add the parsed infos of the request to the request
    req.data = data;

    // Add the object that will hold URL Params
    req.data.urlParams = {};

    // Logs the request that is been received
    logs.entryRequest(data);

    // Get the right controller
    const controllerExists = router.routeExists(`${req.data.method}:/${path}`, req);
    const chosenRoute = router.getRoute(`${req.data.method}:/${path}`, req);
    const controllerChosen = chosenRoute.controllerChosen;

    // Logs the processing and run the route
    // capitalizeBetweenUnderscore(controllerChosen)
    await controllerExists ? logs.processingByControler(`${controllerChosen}`) : logs.controllerNotFound();
    if (controllerExists && !isObjectEmpty(data.params)) await logs.displayParameters(data);
    await chosenRoute.routingFunction(req, res).catch((err: any) => {
      res.status(err.statusCode).json(err.response);
    });
    await logs.finishedProcessing(res.statusCode, data);
  });
};