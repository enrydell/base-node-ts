const http = require('http');
const https = require('https');
let StringDecoder = require('string_decoder').StringDecoder;
let paramsDecoder = new StringDecoder('utf-8');

exports.get = (url) => {
    return new Promise((resolve, reject) => {
        if (url.split('//')[0] == 'http:') {
            http.get(url, res => {
                const { statusCode } = res;
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', _ => {
                    body += paramsDecoder.end();
                    if(statusCode == 200) {
                        resolve(JSON.parse(body));
                    } else {
                        reject(JSON.parse(body));
                    };
                });
            }).on('error', err => {
                reject(err);
            });
        } else {
            https.get(url, res => {
                const { statusCode } = res;
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', _ => {
                    body += paramsDecoder.end();
                    if(statusCode == 200) {
                        resolve(JSON.parse(body));
                    } else {
                        reject(JSON.parse(body));
                    };
                });
            }).on('error', err => {
                reject(err);
            });
        };
    });
};

exports.post = (url, body = {}) => {
    return new Promise((resolve, reject) => {
        if (url.split('//')[0] == 'http:') {
            let options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            const req = http.request(url, options, res => {
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', _ => {
                    body += paramsDecoder.end();
                    resolve(JSON.parse(body));
                });
            }).on('error', err => {
                reject(err);
            });
            req.write(JSON.stringify(body));
            req.end();
        } else {
            let options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            const req = https.request(url, options, res => {
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', _ => {
                    body += paramsDecoder.end();
                    resolve(JSON.parse(body));
                });
            }).on('error', err => {
                reject(err);
            });
            req.write(JSON.stringify(body));
            req.end();
        };
    });
};