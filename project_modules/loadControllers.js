const fileSystem = require('fs');
const path = require('path');

const capitalize = (s) => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
}

let controllers = {};
const controllersDirectory = path.join(__dirname, `../${modules.controllers()}`);

module.exports = _ => {
    let files = fileSystem.readdirSync(controllersDirectory, (err, files) => {
        if(err) {
            return console.error(`Unable to read ${controllersDirectory} folder.`);
        };
    });
    files.forEach((file, index) => {
        controllers[file.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${controllersDirectory}/${file}`
    });
    return controllers;
}