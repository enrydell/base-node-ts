// const fileSystem = require('fs');
// const path = require('path');

import { readdirSync } from "fs";
import { join } from "path";
import * as modules from "../modules";

const capitalize = (s: String): String => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
}

let controllers: Object = {};
const controllersDirectory = join(__dirname, `../app/controllers`);

let loadControllers = () => {
    let files = readdirSync(controllersDirectory);
    // (encoding: any, withFileTypes: any) => {
    //     if(err) {
    //         return console.error(`Unable to read ${controllersDirectory} folder.`);
    //     };
    // };
    files.forEach((file, index) => {
        controllers[file.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${controllersDirectory}/${file}`
    });
    return controllers;
}

export {
    loadControllers
}