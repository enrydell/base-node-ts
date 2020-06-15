const { createServer, IncomingMessage, ServerResponse } = require("http");
const { processRequest } = require('../request_processer');
const { environment } = require('@config/environments');
const { logs } = require('../logs');

exports.Server = class Server {
  static init() {
    createServer((req, res) => {

      // Main function that process all requests
      processRequest(req,res);
      // .catch(err => {
      //   console.log(err);
      // });
      
    }).listen(environment.port, () => {
      logs.serverStarted(environment);
    });
    return new Server();
  }

  include(moduleToInclude) {
    moduleToInclude();
  }
}