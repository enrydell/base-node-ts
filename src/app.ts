import 'module-alias/register';

import "./config/prototypes";
import { Server } from '@base/server';
import { routes } from "./modules";
import { dbConnect } from '@base/database';

const server = Server.create();
server.include(routes)

dbConnect()
  .catch(err => {
    console.log(err);
  })

// The Req object expose a lot of useful information about the request through a paramter: data.
// The Res object has a .status() to set the HTTP status of the response,
// as well as a .json() that accepts an object and send a JSON response.

// To perform requests within the project, require the config/modules/requests.js file.
// It exposes a get(url) and a post(url, params).

// The config/modules/logs.js has some pretty useful logging functions.

// The middlewares inside routes needs to return a object with, at least, the statusCode if 200.
// Otherwise, it is needed a response attribute as well with a message attribute.

// All kinds of params are grouped into a params attribute inside the req object.