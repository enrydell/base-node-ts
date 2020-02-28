const http = require('http');
const url = require('url');
let StringDecoder = require('string_decoder').StringDecoder;

const environment = require('./app/config/environments');
const router = require('./app/config/routes');
const logs = require('./app/config/logs');

function processRequest(req,res) {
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

    req.on('end', _ => {
        body += bodyDecoder.end();

        // Logs the request thats is been received
        logs.entryRequest(data);

        // Get the controller
        let chosenRoute = typeof(router[path]) !== 'undefined' ? router[path] : router['notFound'];

        // chosenRoute(req,res);

        chosenRoute(data, (httpCode = 200, body = {}) => {
            // Stringify the body response
            let bodyString = JSON.stringify(body);

            // Set the response headers
            res.setHeader('Content-Type', 'application/json');
            res.writeHead(httpCode);
            // res.writeHead(httpCode, null, {
            //     'Content-Type': 'application/json',
            // });

            res.end(bodyString);
        });
    });
}

let server = http.createServer((req,res) => {
    processRequest(req,res);
});

server.listen(environment.port, _ => {
    console.log(`Server is UP on port: ${environment.port}`);
});