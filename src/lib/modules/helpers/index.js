const { logs } = require("../logs");
const { createHmac, randomBytes } = require('crypto');
const bcrypt = require('bcrypt');

/**
 * Some functions to extend objects funcionalities
 * and vairous tasks
 */

function isObjectEmpty(object) {
  for (const key in object) {
    if (object.hasOwnProperty(key)) return false;
  }
  return true;
};

function stringToISOStringDate(date) {
  let [ dia, mes, ano ] = date.split('/');
  return `${ano}-${mes}-${dia}`;
}

function header(header, content) {
  this.setHeader(header, content);
  return this;
}

function status(httpCode) {
  this.statusCode = httpCode;
  return this;
};

function json(body) {
  const chunk = this.statusCode == 404 && isObjectEmpty(body) ? { message: 'Not Found' } : body
  const bodyString = JSON.stringify(chunk);
  this.setHeader('Content-Type', 'application/json');
  this.end(bodyString);
  if (this.statusCode >= 400) {
    logs.error(isObjectEmpty(body) ? { message: 'Not Found' } : body);
  } else {
    logs.finishedProcessing(this.statusCode, this.req);
  };
  return this;
};

// function json(body = {}) {
//   const bodyString = JSON.stringify(this.statusCode == 404 ? (isObjectEmpty(body) ? { message: 'Not Found' } : body) : body);
//   this.setHeader('Content-Type', 'application/json');
//   this.end(bodyString);
//   if (this.statusCode >= 400) {
//     logs.error(isObjectEmpty(body) ? { message: 'Not Found' } : body);
//   };
// };

// function hashDeprecated(value) {
//   const secret = 'ThisIsAGiantVeryLongSecretToUseOnHashing';
//   return createHmac('sha256', secret).update(value).digest('hex');
// }

async function hash(value) {
  return await bcrypt.hash(value, 8);
}

async function isValid(plainText, hash) {
  return await bcrypt.compare(plainText, hash);
}

function generateToken() {
  const token = randomBytes(55).toString('hex');
  return token;
}

function UUID(){
  var dt = new Date().getTime();
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = (dt + Math.random()*16)%16 | 0;
    dt = Math.floor(dt/16);
    return (c == 'x' ? r :(r&0x3|0x8)).toString(16);
  });
  return uuid;
}

/**
 * Exporting the data
 */

module.exports = {
  status,
  json,
  header,
  hash,
  generateToken,
  isObjectEmpty,
  stringToISOStringDate,
  isValid,
  UUID
}