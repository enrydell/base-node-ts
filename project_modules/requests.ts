// const http = require('http');
// const https = require('https');
// let StringDecoder = require('string_decoder').StringDecoder;

import { get as httpGet, request as httpRequest } from "http";
import { get as httpsGet, request as httpsRequest } from "https";
import { StringDecoder } from "string_decoder";


let paramsDecoder = new StringDecoder('utf-8');

let get = (url: any) => {
    return new Promise((resolve: any, reject: any) => {
        if (url.split('//')[0] == 'http:') {
            httpGet(url, res => {
                const { statusCode } = res;
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', () => {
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
            httpsGet(url, res => {
                const { statusCode } = res;
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', () => {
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

let post = (url: any, body = {}) => {
    return new Promise((resolve: any, reject: any) => {
        if (url.split('//')[0] == 'http:') {
            let options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            const req = httpRequest(url, options, res => {
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', () => {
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
            const req = httpsRequest(url, options, res => {
                let body = '';
                res.on('data', data => {
                    body += paramsDecoder.write(data);
                });
                res.on('end', () => {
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

export const requests = {
    get,
    post
};