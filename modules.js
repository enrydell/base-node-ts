module.exports = {
    // Base modules for the application
    environment: _ => require("./config/environments"),
    logs: _ => require("./project_modules/logs"),
    processRequest: _ => require("./project_modules/processRequest"),
    prototypes: _ => require("./project_modules/prototypes"),
    requests: _ => require("./project_modules/requests"),
    router: _ => require("./project_modules/router"),
    loadControllers: _ => require("./project_modules/loadControllers"),
    
    /**
     * To load the right controller it is needed to load the correct file,
     * so here it is just set where they are,
     * not requiring it upfront.
     * The router is responsible to use this path and load the file.
     */
    controllers: _ => './app/controllers',

    // Extra funcionalities
    routes: _ => require("./app/routes"),
    nativePrototypes: _ => require("./config/nativePrototypes"),
}