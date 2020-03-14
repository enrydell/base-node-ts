let enviroment = {};

/**
 * Environment configuration
 */

enviroment.development = {
    envType: 'development',
    port: 3000
};

enviroment.homolog = {
    envType: 'homolog',
    port: 8000
};

enviroment.production = {
    envType: 'production',
    port: 8000
};

let chosenEnvironment = process.env.NODE_ENV == 'production' ? 'production' : (process.env.NODE_ENV == 'homolog' ? 'homolog' : 'development');
enviroment[chosenEnvironment]['getEnv'] = _ => chosenEnvironment.toUpperCase();
module.exports = enviroment[chosenEnvironment];