const { readdirSync } = require("fs");
const { join } = require("path");

const capitalize = (s) => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const controllers = {};
const controllersDirectory = join(__dirname, `../../app/controllers`);

exports.loadControllers = function() {
  const files = readdirSync(controllersDirectory);
  files.forEach((file, index) => {
    controllers[file.replace(/[$\.]ts|[$\.]js/, '').split(/\./g).map(partOfName => capitalize(partOfName)).join('')] = `${controllersDirectory}/${file.replace(/[$\.]ts|[$\.]js/, '')}`;
  });
  return controllers;
};