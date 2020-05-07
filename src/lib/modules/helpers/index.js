const { logs } = require("../logs");
const { createHmac } = require('crypto');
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

function status(httpCode) {
  this.statusCode = httpCode;
  return this;
};

function json(body = {}) {
  const bodyString = JSON.stringify(this.statusCode == 404 ? (isObjectEmpty(body) ? { message: 'Not Found' } : body) : body);
  this.setHeader('Content-Type', 'application/json');
  this.end(bodyString);
  if (this.statusCode >= 400) {
    logs.error(isObjectEmpty(body) ? { message: 'Not Found' } : body);
  };
};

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
  const possibleChar = 'zxcvbnmasdfghjklqwertyuiop1234567890ZXCVBNMASDFGHJKLQWERTYUIOP!@#$%&*()';
  let token = '';
  for(let i = 1; i < 55; i++) {
    token += possibleChar.charAt(Math.floor(Math.random() * possibleChar.length));
  }
  return token;
}


/**
 * Exporting the data
 */

module.exports = {
  status,
  json,
  hash,
  generateToken,
  isObjectEmpty,
  stringToISOStringDate,
  isValid
}