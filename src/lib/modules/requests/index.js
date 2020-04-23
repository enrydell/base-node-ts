const http = require("http");
const https = require("https");
const { StringDecoder } = require("string_decoder");


const paramsDecoder = new StringDecoder('utf-8');

const get = (url, options = {
  protocol: url.split('//')[0],
  headers: {
    'Content-Type': 'application/json'
  }
}) => {
  return new Promise((resolve, reject) => {
    // if (url.split('//')[0] == 'http:') {
      http.get(url, options, res => {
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
    // } else {
    //   https.get(url, options, res => {
    //     const { statusCode } = res;
    //     let body = '';
    //     res.on('data', data => {
    //       body += paramsDecoder.write(data);
    //     });
    //     res.on('end', () => {
    //       body += paramsDecoder.end();
    //       if(statusCode == 200) {
    //         return resolve(JSON.parse(body));
    //       } else {
    //         return reject(JSON.parse(body));
    //       };
    //     });
    //   }).on('error', err => {
    //     return reject(err);
    //   });
    // };
  });
};

const post = (url, body, options = {
  protocol: url.split('//')[0],
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
}) => {
  return new Promise((resolve, reject) => {
    // if (url.split('//')[0] == 'http:') {
      const req = http.request(url, options, res => {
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
    // } else {
    //   const req = https.request(url, options, res => {
    //     let body = '';
    //     res.on('data', data => {
    //       body += paramsDecoder.write(data);
    //     });
    //     res.on('end', () => {
    //       body += paramsDecoder.end();
    //       return resolve(JSON.parse(body));
    //     });
    //     return }).on('error', err => {
    //     return reject(err);
    //   });
    //   req.write(JSON.stringify(body));
    //   req.end();
    // };
  });
};

exports.requests = {
  get,
  post
};