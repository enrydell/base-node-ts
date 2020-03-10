/**
 * Some logging functions to make the system ready to log each part of the process
 */

const logs = {
    entryRequest: data => {
        console.log('\n');
        console.log(`${data.date.toDateString()} ${data.date.toTimeString()} Router Started: ${data.httpMethod} ${data.method} "/${data.path}" for ${data.origin}`);
    },
    processingByControler: controller => {
        console.log(`Processing by ${controller}`);
    },
    controllerNotFound: _ => {
        console.log(`The controller you were requesting was not found`);
    },
    finishedProcessing: (httpCode, data) => {
        let date = new Date();
        console.log(`${date.toDateString()} ${date.toTimeString()} Router Completed: protocol=${data.httpMethod} method=${data.method} host=${data.origin} endpoint="/${data.path}" status=${httpCode}`);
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