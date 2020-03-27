import { default as environment } from '@config/environments'

/**
 * Some logging functions to make the system ready to log each part of the process
 */

const colors = {
  Reset: "\x1b[0m",
  Bright: "\x1b[1m",
  Dim: "\x1b[2m",
  Underscore: "\x1b[4m",
  Blink: "\x1b[5m",
  Reverse: "\x1b[7m",
  Hidden: "\x1b[8m",

  FgBlack: "\x1b[30m",
  FgRed: "\x1b[31m",
  FgGreen: "\x1b[32m",
  FgYellow: "\x1b[33m",
  FgBlue: "\x1b[34m",
  FgMagenta: "\x1b[35m",
  FgCyan: "\x1b[36m",
  FgWhite: "\x1b[37m",

  BgBlack: "\x1b[40m",
  BgRed: "\x1b[41m",
  BgGreen: "\x1b[42m",
  BgYellow: "\x1b[43m",
  BgBlue: "\x1b[44m",
  BgMagenta: "\x1b[45m",
  BgCyan: "\x1b[46m",
  BgWhite: "\x1b[47m"
};

function filterSensibleValues(json: Record<string, any>) {
  const newJson: Record<string, any> = {};
  for (const key in json) {
    if (key.toString().includes('password')) {
      newJson[key] = "[FILTERED]";
    } else {
      if (typeof(json[key]) == 'object') {
        newJson[key] = filterSensibleValues(json[key]);
      } else if (!key.toString().includes('unhashedPassword')) {
        newJson[key] = json[key];
      }
    };
  };
  return newJson;
};

const logWarningDatesMessages = function(date) {
  return `[${date.toDateString()} ${date.toTimeString()}]`
}

const logs = {
  dbConnected: () => {
    const date = new Date();
    console.log(`${colors.FgGreen}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Server:${colors.Reset} Connected to the Database`, colors.Reset);
  },
  serverStarted: (env) => {
    const date = new Date();
    console.log(`${colors.FgGreen}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Server:${colors.Reset} Server is UP on port: ${env.port} on ${env.getEnv()} mode`, colors.Reset);
  },
  entryRequest: (data: any): void => {
    console.log();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(data.date) : ''} Router Started:${colors.Reset}${colors.Dim} ${data.httpMethod} ${data.method} "/${data.path}" for ${data.origin}`, colors.Reset);
  },
  processingByControler: (controller: any): void => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}Processing by ${colors.Bright}${controller}()`, colors.Reset);
  },
  displayParameters: (data: any): void => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}Parameters => ${JSON.stringify(filterSensibleValues(data.params))}`, colors.Reset);
  },
  controllerNotFound: (): void => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}The controller you were requesting was not found`, colors.Reset);
  },
  finishedProcessing: (httpCode: number, data: any): void => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Router Completed:${colors.Reset}${colors.Dim} protocol=${colors.Reset}${colors.FgYellow}${data.httpMethod}${colors.Reset} ${colors.Dim}method=${colors.Reset}${colors.FgYellow}${data.method}${colors.Reset} ${colors.Dim}host=${colors.Reset}${colors.FgYellow}${data.origin}${colors.Reset} ${colors.Dim}endpoint=${colors.Reset}${colors.FgGreen}"/${data.path}"${colors.Reset} ${colors.Dim}status=${colors.Reset}${httpCode >= 200 && httpCode < 300 ? colors.FgGreen : (httpCode >= 301 && httpCode < 400 ? colors.FgYellow : colors.FgRed)}${httpCode}${colors.Reset} ${colors.Dim}elapsed=${colors.Reset}${colors.FgGreen}${date.getMilliseconds() - data.date.getMilliseconds()}ms`, colors.Reset);
    console.log();
  },
  error: (body: any): void => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}Error raised: ${body.message}`, colors.Reset);
  },
};

/**
 * Exporting the data
 */

export { 
  logs
};