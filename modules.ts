// Base modules for the application
export { default as environment } from "./config/environments";
export { logs } from "./project_modules/logs";
export { helpers } from "./project_modules/helpers";
export { requests } from "./project_modules/requests";
export { loadControllers } from "./project_modules/controllers_loader";
export { router } from "./project_modules/router";
export { processRequest } from "./project_modules/request_processer";

// export * from "./app/controllers";

export { routes } from "./app/routes";
// export { default as nativePrototypes } from "./config/nativePrototypes";