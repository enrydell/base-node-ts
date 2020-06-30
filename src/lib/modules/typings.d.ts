import { IncomingMessage, ServerResponse } from "http";

declare class Request extends IncomingMessage {
  res: Object;
  urlParams: Object;
  params: Object;
  path: string;
  login: Function;
  logout: Function;
  verify: Function;
  retrieveUserID: Function;
  data: Object;
  id: string;
  protocol: string;
  origin: string;
  date: Date;
  controllerChosen: Function;
  currentUser: Object;
}

declare class Response extends ServerResponse {
  req: Object;
  
  header(header: string, content: string): this;

  status(httpCode: number): this;
  
  json(body: Object): this;
}

export {
  Request,
  Response
}