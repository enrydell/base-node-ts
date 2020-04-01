import { readdirSync } from "fs";
import { join } from "path";

const capitalize = (s: string): string => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const middlewares: Record<string, any> = {};
const middlewaresDirectory = join(__dirname, `../../app/middlewares`);

export function loadMiddlewares() {
  const files = readdirSync(middlewaresDirectory);
  files.forEach((file, index) => {
    middlewares[file.replace(/[$\.]ts|[$\.]js/, '').split(/\./g).map(partOfName => capitalize(partOfName)).join('')] = `${middlewaresDirectory}/${file.replace(/[$\.]ts|[$\.]js/, '')}`;
  });
  return middlewares;
};