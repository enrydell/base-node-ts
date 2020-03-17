// const url = require('url');
// let StringDecoder = require('string_decoder').StringDecoder;

// const { getRoute, routeExists } = require('./router');
// const logs = require('./logs');
// const prototypes = require('./prototypes');

import { parse } from "url";
import { StringDecoder } from "string_decoder";
import { getRoute, routeExists } from "./router";
import { logs } from "./logs";
import * as prototypes from "./prototypes";

// const capitalize = (s) => {
//     if (typeof s !== 'string') return '';
//     return s.charAt(0).toUpperCase() + s.slice(1);
// };

// const capitalizeBetweenUnderscore = (s) => {
//     let allCapitalized = s.split('_').map(entry => {
//         return capitalize(entry);
//     });
//     return allCapitalized.join('');
// };

function processRequest(req: any, res: any) {    
    // Get when the request was recieved
    let date = new Date();

    // Get the HTTP Headers
    let headers = req.headers;

    // Get the URL
    let parsedUrl = parse(req.url, true);

    // Get the HTTP style
    let httpMethod = parsedUrl.protocol == null ? 'HTTP' : parsedUrl.protocol;

    // Get the HTTP Verb
    let method = req.method.toUpperCase();

    // Get the Origin
    let origin = parsedUrl.host == null ? 'localhost' : parsedUrl.host;

    // Get the endpoint
    let path = parsedUrl.pathname != null ? parsedUrl.pathname.replace(/^\/+|\/+$/g, '') : '';

    // Get the Query
    let query = parsedUrl.query;

    // Get the Payload - Body -, if there's any
    let paramsDecoder = new StringDecoder('utf-8');
    let paramsAsString = '';
    req.on('data', (data: any) => {
        if (method != 'GET') paramsAsString += paramsDecoder.write(data);
    });

    // Add some helper functions to the Response object
    for (let prototype in prototypes) {
        res[prototype] = require('./prototypes')[prototype];
    };

    // When the request is fully received
    req.on('end', async () => {
        paramsAsString += paramsDecoder.end();

        // Convert the params to a JSON
        let params;
        if (paramsAsString != '') {
            params = JSON.parse(paramsAsString);
        } else {
            params = {};
        };

        // Attach the query to the params object
        for (let entry in query) {
            params[entry] = query[entry];
        };

        // Build the Data object to send to the controller
        let data = {
            date,
            httpMethod,
            method,
            origin,
            headers,
            path,
            params
        };

        // Add the parsed infos of the request to the request
        req.data = data;

        // Logs the request that is been received
        logs.entryRequest(data);

        // Get the right controller
        let controllerExists = routeExists(`${req.data.method}:/${path}`, req);
        let chosenRoute = getRoute(`${req.data.method}:/${path}`, req);
        let controllerChosen = chosenRoute.controllerChosen;

        // Logs the processing and run the route
        // capitalizeBetweenUnderscore(controllerChosen)
        await controllerExists ? logs.processingByControler(`${controllerChosen}`) : logs.controllerNotFound();
        if (controllerExists && !data.params.isEmpty()) await logs.displayParameters(data);
        await chosenRoute.routingFunction(req,res).catch((err: any) => {
            res.status(err.statusCode).json(err.response);
        });
        await logs.finishedProcessing(res.statusCode, data);
    });
};

/**
 * Exporting the function
 */

export {
    processRequest
};