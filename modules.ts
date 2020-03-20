// Base modules for the application
export { default as environment } from "./config/environments";
export { logs } from "./lib/modules/logs";
export { helpers } from "./lib/modules/helpers";
export { requests } from "./lib/modules/requests";
export { loadControllers } from "./lib/modules/controllers_loader";
export { router } from "./lib/modules/router";
export { processRequest } from "./lib/modules/request_processer";

// export * from "./app/controllers";

export { routes } from "./app/routes";
// export { default as nativePrototypes } from "./config/nativePrototypes";