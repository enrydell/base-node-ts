const url = require('url');
let StringDecoder = require('string_decoder').StringDecoder;

const routes = require('../../app/routes');
const { getRoute, routeExists } = require('./router');
const logs = require('./logs');
const prototypes = require('./prototypes');

const capitalize = (s) => {
    if (typeof s !== 'string') return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
};

function processRequest(req, res) {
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

    for(entry in query) {
        let newParam = {}
        newParam[entry] = query[entry]
        params += paramsDecoder.write(JSON.stringify(newParam));
    }

    // Add some helper functions to the Response object
    for(prototype in prototypes) {
        res[prototype] = require('./prototypes')[prototype];
    };

    req.on('data', data => {
        params += paramsDecoder.write(data);
    });

    req.on('end', async _ => {
        params += paramsDecoder.end();

        // Build the Data object to send to the controller
        let data = {
            date,
            httpMethod,
            method,
            origin,
            headers,
            path,
            params: params != '' ? JSON.parse(params) : ''
        };

        // Add the parsed infos of the request to the request
        req.data = data

        // Logs the request that is been received
        logs.entryRequest(data);

        // Get the controller
        let controllerExists = routeExists(path);
        let chosenRoute = getRoute(path, req);
        let controllerChosen = `${path.split('/')[0]}Controller.${path.split('/')[1] || 'index'}`;
        await controllerExists ? logs.processingByControler(`${capitalize(controllerChosen)}`) : logs.controllerNotFound();
        await chosenRoute(req,res);
        await logs.finishedProcessing(res.statusCode);
    });
};

module.exports = processRequest;