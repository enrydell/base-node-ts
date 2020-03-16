// const modules = require('./modules');

// On Linux, it is possible to set the modules variable on the global scope
global.modules = require('./modules');

const http = require('http');
const environment = modules.environment();
const routes = modules.routes();
const nativePrototypes = modules.nativePrototypes();
const processRequest = modules.processRequest();

// Load all native prototypes
nativePrototypes();

// Load all routes
routes();

let server = http.createServer((req,res) => {
    // Main function that process all requests
    processRequest(req,res);
});

server.listen(environment.port, _ => {
    console.log(`Server is UP on port: ${environment.port} on ${environment.getEnv()} mode`);
});

// The Req object expose a lot of useful information about the request through a paramter: data.
// The Res object has a .status() to set the HTTP status of the response,
// as well as a .json() that accepts an object and send a JSON response.

// To perform requests within the project, require the config/modules/requests.js file.
// It exposes a get(url) and a post(url, params).

// The config/modules/logs.js has some pretty useful logging functions.

// The middlewares inside routes needs to return a object with, at least, the statusCode if 200.
// Otherwise, it is needed a response attribute as well with a message attribute.

// All kinds of params are grouped into a params attribute inside the req object.