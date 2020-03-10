const url = require('url');
let StringDecoder = require('string_decoder').StringDecoder;

const routes = require('../../app/routes');
const { getRoute, routeExists } = require('./router');
const logs = require('./logs');
const prototypes = require('./prototypes');
const nativePrototypes = require('./nativePrototypes');

const capitalize = (s) => {
    if (typeof s !== 'string') return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
};

function processRequest(req, res) {
    // Load all native prototypes
    nativePrototypes();

    // Load all Routes
    routes();
    
    // Get when the request was recieved
    let date = new Date();

    // Get the HTTP Headers
    let headers = req.headers;

    // Get the URL
    let parsedUrl = url.parse(req.url, true);

    // Get the HTTP style
    let httpMethod = parsedUrl.protocol == null ? 'HTTP' : parsedUrl.protocol;

    // Get the HTTP Verb
    let method = req.method.toUpperCase();

    // Get the Origin
    let origin = parsedUrl.host == null ? 'localhost' : parsedUrl.host;

    // Get the endpoint
    let path = parsedUrl.pathname.replace(/^\/+|\/+$/g, '');

    // Get the Query
    let query = parsedUrl.query;

    // Get the Payload - Body -, if there's any
    let paramsDecoder = new StringDecoder('utf-8');
    let params = '';

    req.on('data', data => {
        params += paramsDecoder.write(data);
    });

    // Add some helper functions to the Response object
    for (prototype in prototypes) {
        res[prototype] = require('./prototypes')[prototype];
    };

    // When the request is fully received
    req.on('end', async _ => {
        params += paramsDecoder.end();

        // Convert the params to a JSON
        if (params != '') {
            params = JSON.parse(params);
        } else {
            params = {};
        };

        // Attach the query to the params object
        for (entry in query) {
            params[entry] = query[entry];
        };

        // Build the Data object to send to the controller
        let data = {
            date,
            httpMethod,
            method,
            origin,
            headers,
            path,
            params
        };

        // Add the parsed infos of the request to the request
        req.data = data

        // Logs the request that is been received
        logs.entryRequest(data);

        // Get the right controller
        let controllerExists = routeExists(path);
        let chosenRoute = getRoute(path, req);
        let controllerChosen = `${path.split('/')[0]}Controller`;

        // Logs the processing and run the route
        await controllerExists ? logs.processingByControler(`${capitalize(controllerChosen)}`) : logs.controllerNotFound();
        if (controllerExists && !data.params.isEmpty()) await logs.displayParameters(data)
        await chosenRoute(req,res)
        await logs.finishedProcessing(res.statusCode, data);
    });
};

/**
 * Exporting the data
 */

module.exports = processRequest;