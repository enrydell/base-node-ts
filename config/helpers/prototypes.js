const logs = require('./logs');

/**
 * Some functions to extend objects funcionalities
 */

function status(httpCode) {
    this.statusCode = httpCode;
    return this;
};

function json(body = {}) {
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

module.exports = {
    status,
    json
};