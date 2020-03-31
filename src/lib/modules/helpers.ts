import { logs } from "./logs";
import { createHmac } from 'crypto';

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

function status(this: any, httpCode: number) {
  this.statusCode = httpCode;
  return this;
};

function json(this: any, body = {}) {
  const bodyString = JSON.stringify(this.statusCode == 404 ? (isObjectEmpty(body) ? { message: 'Not Found' } : body) : body);
  this.setHeader('Content-Type', 'application/json');
  this.end(bodyString);
  if (this.statusCode >= 400) {
    logs.error(isObjectEmpty(body) ? { message: 'Not Found' } : body);
  };
};

function hash(value: string) {
  const secret = 'ThisIsAGiantVeryLongSecretToUseOnHashing'
  return createHmac('sha256', secret).update(value).digest('hex');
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

// export const helpers: Record<string, any> = {
//   status,
//   json,
//   hash,
//   generateToken,
//   isObjectEmpty,
//   stringToISOStringDate
// };

export {
  status,
  json,
  hash,
  generateToken,
  isObjectEmpty,
  stringToISOStringDate
}