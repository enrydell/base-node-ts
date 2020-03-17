// export default {
//     // Base modules for the application
//     environment: () => {export * from "./config/environments"},
//     logs: () => "./project_modules/logs",
//     processRequest: () => "./project_modules/processRequest",
//     prototypes: () => "./project_modules/prototypes",
//     requests: () => "./project_modules/requests",
//     router: () => "./project_modules/router",
//     loadControllers: () => "./project_modules/loadControllers",
//     /**
//      * To load the right controller it is needed to load the correct file,
//      * so here it is just set where they are,
//      * not requiring it upfront.
//      * The router is responsible to use this path and load the file.
//      */
//     controllers: () => './app/controllers',
//     // Extra funcionalities
//     routes: () => "./app/routes",
//     nativePrototypes: () => "./config/nativePrototypes",
// }

// Base modules for the application
export { default as environments } from "./config/environments";
export { logs } from "./project_modules/logs";
export { processRequest } from "./project_modules/processRequest";
export * as prototypes from "./project_modules/prototypes";
export * as requests from "./project_modules/requests";
export * as router from "./project_modules/router";
export { loadControllers } from "./project_modules/loadControllers";

// export * from "./app/controllers";

export { router as routes } from "./app/routes";
// export { default as nativePrototypes } from "./config/nativePrototypes";