require('module-alias/register');

require('@app/routes/api');
require('@app/routes/web');

const Server = require('@base/server');
const database = require('@base/database');
const db = require('@config/db');

const server = new Server();
server.listen();

database.connect(db.url)
  .catch(err => {
    console.log(err);
  })