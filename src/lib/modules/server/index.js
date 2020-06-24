const { createServer, IncomingMessage, ServerResponse } = require("http");
const requestProcesser = require('../request_processer');
const environment = require('@config/environments');
const logs = require('../logs');

module.exports = class Server {
  listen() {
    createServer((req, res) => {

      // Main function that process all requests
      requestProcesser(req, res);
      
    }).listen(environment.port, () => {
      logs.serverStarted(environment);
    });
  }

  include(moduleToInclude) {
    moduleToInclude();
  }
}