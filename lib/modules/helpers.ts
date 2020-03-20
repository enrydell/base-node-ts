import { logs } from "./logs";
import { createHmac } from 'crypto';

/**
 * Some functions to extend objects funcionalities
 * and vairous tasks
 */

function status(this: any, httpCode: number) {
  this.statusCode = httpCode;
  return this;
};

function json(this: any, body = {}) {
  const bodyString = JSON.stringify(this.statusCode == 404 ? (body.isEmpty() ? { message: 'Not Found' } : body) : body);
  this.setHeader('Content-Type', 'application/json');
  this.end(bodyString);
  if (this.statusCode >= 400) {
    logs.error(body.isEmpty() ? { message: 'Not Found' } : body);
  };
};

function hash(value: string) {
  let secret = 'ThisIsAGiantVeryLongSecretToUseOnHashing'
  return createHmac('sha256', secret).update(value).digest('hex');
}

/**
 * Exporting the data
 */

export const helpers: Record<string, any> = {
  status,
  json,
  hash
};