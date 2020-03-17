// const logs = require('./logs');
import { logs } from "./logs";

/**
 * Some functions to extend objects funcionalities
 */

function status(this: any, httpCode: number) {
    this.statusCode = httpCode;
    return this;
};

function json(this: any, body = {}) {
    let bodyString = JSON.stringify(this.statusCode == 404 ? (body.isEmpty() ? { message: 'Not Found' } : body) : body);
    this.setHeader('Content-Type', 'application/json');
    this.end(bodyString);
    if (this.statusCode >= 400) {
        logs.error(body.isEmpty() ? { message: 'Not Found' } : body);
    };
};

/**
 * Exporting the data
 */

export const prototypes: Object = {
    status,
    json
};