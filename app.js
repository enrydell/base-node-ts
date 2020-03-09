const http = require('http');

const environment = require('./config/environments');
const processRequest = require('./config/modules/processRequest');

let server = http.createServer((req,res) => {
    processRequest(req,res);
});

server.listen(environment.port, _ => {
    console.log(`Server is UP on port: ${environment.port} on ${environment.envType.toUpperCase()} mode`);
});