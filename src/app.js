require('module-alias/register');

const { Server } = require('@base/server');
const { apiRoutes, webRoutes } = require("./modules");
const { dbConnect } = require('@base/database');
const { db } = require('@config/db');

const server = Server.init();
server.include(apiRoutes);
server.include(webRoutes);

dbConnect(db.url)
  .catch(err => {
    console.log(err);
  })