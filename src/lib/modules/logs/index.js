const environment = require('@config/environments');
const application = require('@config/application');
let fs = require('fs');
let path = require('path');
const loggingDir = path.join(__dirname, '../../../.logs');
const loggingFile = `${loggingDir}/${environment.envType}.log`;


/**
 * Some append log functions to files
 */
if(environment.envType == 'development') {
  if(!fs.existsSync(loggingDir)) {
    fs.mkdirSync(loggingDir);
  }
}

if(fs.existsSync(loggingFile)) {
  const { birthtime } = fs.statSync(loggingFile);
  const now = new Date();
  
  // 3600000 milliseconds == 1 hour
  const day = 24 * 3600000;
  if (now.getTime() - birthtime.getTime() > day) {
    fs.unlinkSync(loggingFile);
  }
}

function logToFile(string) {
  fs.open(loggingFile, 'a', function(err, file) {
    if(!err && file) {
      fs.appendFile(file, `${string}\n`, function(err) {
        if(!err) {
          fs.close(file, function(err) {
            if(err) {
              console.log('Unable to close logging file');
            }
          });
        } else {
          console.log('Unable to append data to logging file');
        }
      });
    } else {
      console.log('Unable to open logging file');
    }
  });
}

/**
 * Some useful console colors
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

function filterSensibleValues(json) {
  const newJson = {};
  for (const key in json) {
    if (application.filterOut.filter(filteredAttr => filteredAttr == key).length > 0) {
      newJson[key] = "[FILTERED]";
    } else {
      if (typeof(json[key]) == 'object') {
        newJson[key] = filterSensibleValues(json[key]);
      } else {
        newJson[key] = json[key];
      }
    };
  };
  return newJson;
};

// const logWarningDatesMessages = function(date) {
//   return `[${date.toDateString()} ${date.toTimeString()}]`
// }

/**
 * Some logging functions to make the system ready to log each part of the process
 */
const logs = {
  logWarningDatesMessages: function(date) {
    return `[${date.toDateString()} ${date.toTimeString()}]`
  },
  dbConnected: _ => {
    const date = new Date();
    console.log(`${colors.FgGreen}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Server:${colors.Reset} Connected to the Database`);
    logToFile(`${logs.logWarningDatesMessages(date)} Server: Connected to the Database`);
  },
  serverStarted: env => {
    const date = new Date();
    console.log(`${colors.FgGreen}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Server:${colors.Reset} Server is UP, port: ${env.port}, mode: ${env.getEnv()}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Server: Server is UP, port: ${env.port}, mode: ${env.getEnv()}`);
  },
  entryRequest: req => {
    console.log();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(req.date) : ''} Router Started:${colors.Reset}${colors.Dim} [${req.id}] ${req.protocol} ${req.method} "/${req.path}" for ${req.origin} at ${req.date}${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(req.date)} Router Started: [${req.id}] ${req.protocol} ${req.method} "/${req.path}" for ${req.origin} at ${req.date}`);
  },
  processingByControler: req => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}[${req.id}] Processing by ${colors.Bright}${req.controllerChosen}()${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Router Working: [${req.id}] Processing by ${req.controllerChosen}()`);
  },
  displayParameters: req => {
    let params;
    if(application.manipulateParamsLogging) {
      params = application.manipulateParamsLogging(req.params);
    } else {
      params = req.params;
    }
    const date = req.date;
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}[${req.id}] Parameters => ${JSON.stringify(filterSensibleValues(params))}${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Router Working: [${req.id}] Parameters => ${JSON.stringify(filterSensibleValues(params))}`);
  },
  controllerNotFound: req => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}[${req.id}] The controller you were requesting was not found${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Router Working: [${req.id}] The controller you were requesting was not found`);
  },
  
  finishedProcessing: (httpCode, req) => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Ended:${colors.Reset} ${colors.FgWhite}[${req.id}] Completed ${req.protocol} ${req.method} "/${req.path}" with a ${httpCode} in ${date.getMilliseconds() - req.date.getMilliseconds()}ms${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Router Ended: [${req.id}] Completed ${req.protocol} ${req.method} "/${req.path}" with a ${httpCode} in ${date.getMilliseconds() - req.date.getMilliseconds()}ms`);
    console.log('\n');
  },

  /**
   * Heroku-styled logging
   */
  // finishedProcessing: (httpCode, data) => {
  //   const date = new Date();
  //   console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Completed:${colors.Reset} ${colors.Dim}id=${colors.Reset}${colors.FgGreen}${data.id}${colors.Reset} ${colors.Dim}protocol=${colors.Reset}${colors.FgYellow}${data.protocol}${colors.Reset} ${colors.Dim}method=${colors.Reset}${colors.FgYellow}${data.method}${colors.Reset} ${colors.Dim}host=${colors.Reset}${colors.FgYellow}${data.origin}${colors.Reset} ${colors.Dim}endpoint=${colors.Reset}${colors.FgGreen}"/${data.path}"${colors.Reset} ${colors.Dim}status=${colors.Reset}${httpCode >= 200 && httpCode < 300 ? colors.FgGreen : (httpCode >= 301 && httpCode < 400 ? colors.FgYellow : colors.FgRed)}${httpCode}${colors.Reset} ${colors.Dim}elapsed=${colors.Reset}${colors.FgGreen}${date.getMilliseconds() - data.date.getMilliseconds()}ms${colors.Reset}`);
  //   console.log();
  // },

  error: (res, body) => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} Router Working:${colors.Reset} ${colors.FgWhite}[${res.getHeader('x-request-id')}] Error raised: ${body.message}${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} Router Working: [${res.getHeader('x-request-id')}] Error raised: ${body.message}`);
  },
  mongdodb: (action, isConsole) => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} MongoDB:${colors.Reset} ${colors.FgWhite}${action}${colors.Reset}`);
    logToFile(`${logs.logWarningDatesMessages(date)} MongoDB: ${action}`);
  },
  dbIndexes: indexes => {
    const date = new Date();
    console.log(`${colors.FgYellow}${environment.envType == 'development' ? logs.logWarningDatesMessages(date) : ''} MongoDB:${colors.Reset} Creating indexes ${JSON.stringify(indexes)}`);
    logToFile(`${logs.logWarningDatesMessages(date)} MongoDB: Creating indexes ${JSON.stringify(indexes)}`);
  }
};

/**
 * Exporting the data
 */

exports.logs = logs;