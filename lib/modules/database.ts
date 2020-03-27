import { MongoClient } from 'mongodb';
const packageJson = require('../../package.json');
import { readdirSync } from "fs";
import { join } from "path";
import { logs } from './logs';

const capitalize = (s: string): string => {
  if (typeof s !== 'string') return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const models: Record<string, any> = {};
const modelsDirectory = join(__dirname, `../../app/models`);

export let db;

function createValidation(db, callback) {
  /**
   * @TODO, varrer os models e carregá-los para criar
   * as collections da forma correta
   */
  const collections = readdirSync(modelsDirectory);
  collections.forEach((collection, index) => {
    models[collection.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${modelsDirectory}/${collection}`;
  });

  let obj = new Object();
  for (let key in models) {
    if (!obj[key]) {
      db.createCollection(key.toString(), {
        // 'validator': { 
        //   '$or': [
        //     { 'phone': { '$type': "string" } },
        //     { 'email': { '$regex': /@mongodb\.com$/ } },
        //     { 'status': { '$in': [ "Unknown", "Incomplete" ] } }
        //   ]
        // }
      }, function(err, results) {
        callback();
      });
    }
  }
}

export function connect(mongoURL = 'mongodb://localhost:27017') {
  return new Promise((resolve, reject) => {
    const client = new MongoClient(mongoURL, { useUnifiedTopology: true })
    client.connect(function(err) {
      if (err) {
        return reject(err);
      }

      db = client.db(packageJson['name']);
      createValidation(db, () => {
        // client.close();
        logs.dbConnected();
        resolve();
      })
    });
  });
}

const mongoMethods = {
  create: function(object) {
    return new Promise((resolve, reject) => {
      if (!(object instanceof loadedModels[this.class])) object = new loadedModels[this.class](object);
      db.collection(this.class).insertOne(object, function(err, result) {
        if (err) {
          return reject(err);
        }
        resolve(result.ops);
      });
    })
  },
  update: function(objectToUpdate, attributesToAdd) {
    return new Promise((resolve, reject) => {
      if (!(objectToUpdate instanceof loadedModels[this.class])) objectToUpdate = new loadedModels[this.class](objectToUpdate);
      db.collection(this.class).updateOne({ '_id': objectToUpdate._id }, { '$set': { ...attributesToAdd } }, async (err, result) => {
        if (err) {
          return reject(err);
        }
        await loadedModels[this.class].where({ '_id': objectToUpdate._id }).then(result => {
          resolve(result);
        }, err => {
          reject(err);
        })
      });
    })
  },
  delete: function(object) {
    return new Promise((resolve, reject) => {
      db.collection(this.class).deleteOne({ "_id": object._id }, function(err, result) {
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    })
  },
  deleteAll: function(array) {
    return new Promise((resolve, reject) => {
      Promise.all(
        array.map(item => {
          return this.delete(item);
        })
      ).then(result => {
        resolve(result);
      }, err => {
        reject(err);
      })
    });
  },
  where: function(expression) {
    return new Promise((resolve, reject) => {
      db.collection(this.class).find(expression).toArray((err, result) => {
        if (err) {
          return reject(err);
        }
        let objs: Object[] = []
        for(let item of result) {
          if (item) objs.push(new loadedModels[this.class](item))
        }
        resolve(objs);
      });
    })
  },
}

const loadedModels = {}

export function Model(modelName, model): any {
  let obj = new Object();
  loadedModels[modelName] = function(params) {
    for (let attribute in { ...model }) {
      if (!obj[attribute]) {
        if (typeof(model[attribute]) == 'function') {
          this[attribute] = model[attribute];
        } else if(typeof(model[attribute]) == 'object') {
          this[attribute] = model[attribute].default ? model[attribute].default : model[attribute].type();
        } else {
          this[attribute] = model[attribute];
        }
      }
    }

    // let date = new Date()
    // this['createdAt'] = `${date.toDateString()} ${date.toTimeString()}`;
    // this['updatedAt'] = `${date.toDateString()} ${date.toTimeString()}`;

    /**
     * The constructor params
     * when instantiating the object
     */
    if (!params) params = {};
    for(let param in { ...params }) {
      this[param] = params[param];
    }

    Object.defineProperty(this, 'class', {
      enumerable: false,   // não enumerável
      configurable: false, // não configurável
      writable: false,     // não gravável
      value: modelName
    });
  }

  /**
   * Append some Mongo helpers
   */
  for (let attribute in { ...mongoMethods }) {
    if (!obj[attribute]) {
      loadedModels[modelName][attribute] = mongoMethods[attribute];
    }
  }

  /**
   * Add the class name
   */
  loadedModels[modelName]['class'] = modelName;

  return loadedModels[modelName];
}