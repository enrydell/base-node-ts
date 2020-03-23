import { createServer, IncomingMessage, ServerResponse } from "http";
import { processRequest } from './request_processer';
import { default as environment } from '@config/environments';
import { logs } from './logs';

export class Server {
  static create() {
    createServer((req: IncomingMessage, res: ServerResponse) => {
      // Main function that process all requests
      processRequest(req,res);
    }).listen(environment.port, () => {
      logs.serverStarted(environment);
    });
    return new Server();
  }

  load(module) {
    module()
  }
}