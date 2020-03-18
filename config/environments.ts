/**
 * Environment configuration
 */

const enviroment: Record<string, any> = {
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
enviroment[chosenEnvironment]['getEnv'] = () => chosenEnvironment.toUpperCase();
export default enviroment[chosenEnvironment];