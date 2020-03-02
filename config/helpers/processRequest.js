const url = require('url');
let StringDecoder = require('string_decoder').StringDecoder;

const routes = require('../../app/routes');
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
    let bodyDecoder = new StringDecoder('utf-8');
    let body = '';

    req.on('data', data => {
        body += bodyDecoder.write(data);
    });

    // Build the Data object to send to the controller
    let data = {
        date,
        httpMethod,
        method,
        origin,
        headers,
        path,
        query,
        body
    };

    // Add some helper functions to the Response object
    for(prototype in prototypes) {
        res[prototype] = require('./prototypes')[prototype];
    };

    // Add the parsed infos of the request to the request
    req.reqData = data;
    req.data = function() {
        return req.reqData;
    };

    req.on('end', async _ => {
        body += bodyDecoder.end();

        // Logs the request that is been received
        logs.entryRequest(data);

        // Get the controller
        let controllerExists = typeof(routes[path]) !== 'undefined'
        let chosenRoute = controllerExists ? routes[path] : routes['notFound'];

        let controllerChosen;
        await chosenRoute(req,res).then(controller => controllerChosen = controller);
        await controllerExists ? logs.processingByControler(`${capitalize(controllerChosen)}`) : logs.controllerNotFound();
        await logs.finishedProcessing(res.statusCode);

        // chosenRoute(data, (httpCode = 200, body = {}) => {
        //     // Stringify the body response
        //     // let bodyString = JSON.stringify(body);
            
        //     // Set the response headers
        //     // res.setHeader('Content-Type', 'application/json');
        //     // res.writeHead(httpCode);

        //     // res.end(bodyString);
        // });
    });
};

module.exports = processRequest;