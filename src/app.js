require('module-alias/register');

const { Server } = require('@base/server');
const { routes } = require("./modules");
const { dbConnect } = require('@base/database');
const { db } = require('@config/db');

const server = Server.init();
server.include(routes)

dbConnect(db.url)
  .catch(err => {
    console.log(err);
  })