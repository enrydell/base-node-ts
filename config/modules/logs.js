/**
 * Some logging functions to make the system ready to log each part of the process
 */

const logs = {
    entryRequest: data => {
        console.log('\n');
        console.log(`Received ${data.httpMethod} ${data.method} "/${data.path}" for ${data.origin} at ${data.date.toDateString()} ${data.date.toTimeString()}`);
    },
    processingByControler: controller => {
        console.log(`Processing by ${controller}`);
    },
    controllerNotFound: _ => {
        console.log(`The controller you were requesting was not found`);
    },
    finishedProcessing: httpCode => {
        let date = new Date();
        console.log(`Completed with a ${httpCode} at ${date.toDateString()} ${date.toTimeString()}`);
        console.log('\n');
    },
    error: body => {
        console.log(`Error raised: ${body.message}`)
    },
};

/**
 * Exporting the data
 */

module.exports = logs;