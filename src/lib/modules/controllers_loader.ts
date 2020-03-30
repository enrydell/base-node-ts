import { readdirSync } from "fs";
import { join } from "path";

const capitalize = (s: string): string => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const controllers: Record<string, any> = {};
const controllersDirectory = join(__dirname, `../../app/controllers`);

export function loadControllers() {
  const files = readdirSync(controllersDirectory);
  files.forEach((file, index) => {
    controllers[file.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${controllersDirectory}/${file}`;
  });
  controllers['AuthController'] = join(__dirname, `./auth_controller`)
  return controllers;
};