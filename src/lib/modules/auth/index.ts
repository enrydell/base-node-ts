import secrets from '@config/secrets';
import jwt from 'jsonwebtoken';
import application from '@config/application';
import redis from 'redis';

function signIn(user, req) {
  const token = jwt.sign({ id: user.id || user._id }, secrets.JWT_SECRET_KEY, application.jwtSignOptions);
  req.headers['authorization'] = `Bearer ${token}`;
}

function logOut(req) {
  let decoded;
  try {
    decoded = jwt.verify(req.headers['authorization'].replace('Bearer ', ''), secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
  } catch(e) {
    console.log.bind(req)(e);
  } finally {
    redis.set(`${decoded.id}_${decoded.iat}`, req.headers['authorization'].replace('Bearer ', ''));
    const now = new Date();
    const tokenExpirationDate = new Date(decoded.exp * 1000);
    const timeLeft = (tokenExpirationDate.getTime() - now.getTime())/1000
    redis.expire(`${decoded.id}_${decoded.iat}`, parseInt(timeLeft));
    req.headers['authorization'] = null;
  }
}

function verify(token) {
  try {
    return jwt.verify(token, secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
  } catch(e) {
    console.error(e);
    return undefined;
  }
}

function retrieveUserID(callback) {
  let decoded;
  try {
    decoded = jwt.verify(this.headers['authorization'].replace('Bearer ', ''), secrets.JWT_PUBLIC_KEY, application.jwtVerifyOptions);
  } catch(e) {
    callback(e, null, null);
  } finally {
    redis.get(`${decoded.id}_${decoded.iat}`, (err, value) => {
      if (err || value) {
        callback(err || 'Token already logged out', null, null);
      } else {
        callback(false, decoded.id, (user, next = () => {}) => {
          this.currentUser = user;
          next();
        });
      }
    });
  }
}

const auth = {
  signIn,
  logOut,
  verify,
  retrieveUserID
}

export default auth;