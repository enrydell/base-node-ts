const environment = require('./environments');

const db = {
  development: {
    url: 'mongodb://localhost:27017'
  },
  homolog: {
    url: ''
  },
  production: {
    url: ''
  }
}

module.exports = db[environment.getEnv()];