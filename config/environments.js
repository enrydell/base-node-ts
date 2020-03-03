let enviroment = {};

/**
 * Environment configuration
 */

enviroment.development = {
    envType: 'development',
    port: 3000
};

enviroment.production = {
    envType: 'production',
    port: 8000,
};

let chosenEnvironment = process.env.NODE_ENV == 'production' ? 'production' : 'development';
module.exports = enviroment[chosenEnvironment];