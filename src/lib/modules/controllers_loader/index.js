const { readdirSync, lstatSync } = require("fs");
const { join } = require("path");

const capitalize = (s) => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

let controllers = {};
const controllersDirectory = join(__dirname, `../../../app/controllers`);

exports.loadControllers = function() {
  controllers = loadDirectory(controllersDirectory);
  return controllers;
};

function loadDirectory(controllersDirectory, parent = {}) {
  const files = readdirSync(controllersDirectory);
  files.forEach((file, index) => {
    if(lstatSync(`${controllersDirectory}/${file}`).isDirectory()) {
      if(file != 'web') {
        parent[capitalize(file)] = {};
        loadDirectory(join(controllersDirectory, `/${file}`), parent[capitalize(file)]);
      } else {
        loadDirectory(join(controllersDirectory, `/${file}`), parent);
      }
    } else parent[file.replace(/[$\.]js/, '').split(/\./g).map(partOfName => capitalize(partOfName)).join('')] = `${controllersDirectory}/${file.replace(/[$\.]js/, '')}`;
  });
  return parent;
}