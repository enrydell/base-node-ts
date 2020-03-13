module.exports = {
    environment: () => require("./config/environments"),
    logs: () => require("./project_modules/logs"),
    nativePrototypes: () => require("./project_modules/nativePrototypes"),
    processRequest: () => require("./project_modules/processRequest"),
    prototypes: () => require("./project_modules/prototypes"),
    requests: () => require("./project_modules/requests"),
    router: () => require("./project_modules/router"),
    routes: () => require("./app/routes")
}