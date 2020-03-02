const logs = require('./logs');

function status(httpCode) {
    this.statusCode = httpCode;
    if (httpCode == 404) {
        this.json({
            message: "Not Found"
        });
    };
    return this;
};

function json(body = {}) {
    let bodyString = JSON.stringify(body);
    this.setHeader('Content-Type', 'application/json');
    this.end(bodyString);
    if (this.statusCode == 400) {
        logs.error(body);
    };
};

module.exports = {
    status,
    json
};