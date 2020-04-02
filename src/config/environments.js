/**
 * Environment configuration
 */

const environments = {
  development: {
    envType: 'development',
    port: 3000
  },

  homolog: {
    envType: 'homolog',
    port: 8000
  },

  production: {
    envType: 'production',
    port: 8000
  }
};

const chosenEnvironment = process.env.NODE_ENV == 'production' ? 'production' : (process.env.NODE_ENV == 'homolog' ? 'homolog' : 'development');
environments[chosenEnvironment]['getEnv'] = () => chosenEnvironment.toUpperCase();
exports.environment = environments[chosenEnvironment];