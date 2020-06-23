const fs = require('fs');
const path = require('path');

const jwtPrivateKey = fs.readFileSync(path.join(__dirname, './keys/jwt-private.key'), 'utf8');
const jwtPublicKey = fs.readFileSync(path.join(__dirname, './keys/jwt-public.key'), 'utf8');

module.exports = {
  JWT_SECRET_KEY: jwtPrivateKey,
  JWT_PUBLIC_KEY: jwtPublicKey
}