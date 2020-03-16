export default {
    // Base modules for the application
    environment: () => "./config/environments",
    logs: () => "./project_modules/logs",
    processRequest: () => "./project_modules/processRequest",
    prototypes: () => "./project_modules/prototypes",
    requests: () => "./project_modules/requests",
    router: () => "./project_modules/router",
    loadControllers: () => "./project_modules/loadControllers",
    
    /**
     * To load the right controller it is needed to load the correct file,
     * so here it is just set where they are,
     * not requiring it upfront.
     * The router is responsible to use this path and load the file.
     */
    controllers: () => './app/controllers',

    // Extra funcionalities
    routes: () => "./app/routes",
    nativePrototypes: () => "./config/nativePrototypes",
}