const { readdirSync } = require("fs");
const { join } = require("path");

const capitalize = s => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const middlewares = {};
const middlewaresDirectory = join(__dirname, `../../app/middlewares`);

exports.loadMiddlewares = function() {
  const files = readdirSync(middlewaresDirectory);
  files.forEach((file, index) => {
    middlewares[file.replace(/[$\.]ts|[$\.]js/, '').split(/\./g).map(partOfName => capitalize(partOfName)).join('')] = `${middlewaresDirectory}/${file.replace(/[$\.]ts|[$\.]js/, '')}`;
  });
  return middlewares;
};