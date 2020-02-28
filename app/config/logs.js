const logs = {
    entryRequest: data => {
        console.log(`Received ${data.httpMethod} ${data.method} "/${data.path}" for ${data.origin} at ${data.date.toDateString()} ${data.date.toTimeString()}`);
    },
    processingByControler: controller => {
        console.log(`Processing by ${controller}`);
    },
    controllerNotFound: _ => {
        console.log(`The controller you were requesting was not found`);
    },
};

module.exports = logs