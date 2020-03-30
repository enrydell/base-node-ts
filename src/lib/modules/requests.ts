// const http = require('http');
// const https = require('https');
// let StringDecoder = require('string_decoder').StringDecoder;

import { get as httpGet, request as httpRequest } from "http";
import { get as httpsGet, request as httpsRequest } from "https";
import { StringDecoder } from "string_decoder";


const paramsDecoder = new StringDecoder('utf-8');

const get = (url: any) => {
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
            return resolve(JSON.parse(body));
          } else {
            return reject(JSON.parse(body));
          };
        });
      }).on('error', err => {
        return reject(err);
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
            return resolve(JSON.parse(body));
          } else {
            return reject(JSON.parse(body));
          };
        });
      }).on('error', err => {
        return reject(err);
      });
    };
  });
};

const post = (url: any, body = {}) => {
  return new Promise((resolve: any, reject: any) => {
    if (url.split('//')[0] == 'http:') {
      const options = {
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
          return resolve(JSON.parse(body));
        });
        return }).on('error', err => {
        return reject(err);
      });
      req.write(JSON.stringify(body));
      req.end();
    } else {
      const options = {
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
          return resolve(JSON.parse(body));
        });
        return }).on('error', err => {
        return reject(err);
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