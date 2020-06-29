import { IncomingMessage, ServerResponse } from "http";

declare class Request extends IncomingMessage {
  res: Object;
  urlParams: Object;
  path: string;
  login: Function;
  logout: Function;
  verify: Function;
  retrieveUserID: Function;
}

declare class Response extends ServerResponse {
  req: Object;
  status: Function;
  json: Function
}

export {
  Request,
  Response
}