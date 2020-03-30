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

function createValidations(db, callback) {
  /**
   * @TODO, varrer os models e carregá-los para criar
   * as collections da forma correta
   */
  const collections = readdirSync(modelsDirectory);
  collections.forEach((collection, index) => {
    models[collection.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${modelsDirectory}/${collection}`;
  });

  let obj = {};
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
        if (err) console.log(err);
        callback();
      });
    }
  }
}

let url = '';

export function dbConnect(mongoURL = 'mongodb://localhost:27017') {
  url = mongoURL;
  return new Promise((resolve, reject) => {
    stablishConnection().then((client: MongoClient) => {
      client.close();
      logs.dbConnected();
      resolve();
    }, err => {
      reject(err);
    });
  });
}

function stablishConnection() {
  return new Promise((resolve, reject) => {
    const client = new MongoClient(url, { useUnifiedTopology: true })
    client.connect(function(err) {
      if (err) {
        client.close();
        return reject(err);
      }

      db = client.db(packageJson['name']);
      createValidations(db, () => {
        resolve(client);
      })
    });
  });
}

const mongoStaticsMethods = {
  create: function(object) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        if (!(object instanceof loadedClasses[this.class])) object = new loadedClasses[this.class](object);
        let date = new Date()
        object['createdAt'] = `${date.toDateString()} ${date.toTimeString()}`;
        object['updatedAt'] = `${date.toDateString()} ${date.toTimeString()}`;
        db.collection(this.class).insertOne(object, function(err, result) {
          if (err) {
            client.close();
            return reject(err);
          }
          client.close();
          updateItSelf(object, result.ops[0]);
          resolve(result.ops);
        });
      });
    });
  },
  delete: function(object) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).deleteOne({ "_id": object._id }, function(err, result) {
          if (err) {
            client.close();
            return reject(err);
          }
          client.close();
          resolve([]);
        });
      });
    });
  },
  deleteAll: function(array) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        Promise.all(
          array.map(item => {
            return this.delete(item);
          })
        ).then(result => {
          client.close();
          resolve([]);
        }, err => {
          client.close();
          reject(err);
        });
      });
    });
  },
  where: function(expression) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).find(expression).toArray((err, result) => {
          if (err) {
            client.close();
            return reject(err);
          }
          client.close();
          let objs: Object[] = []
          for(let item of result) {
            if (item) objs.push(new loadedClasses[this.class](item))
          }
          resolve(objs);
        });
      });
    });
  },
}

const mongoObjectMethods = {
  update: function(attributesToAdd) {
    return new Promise((resolve, reject) => {
      if (this._id) {
        stablishConnection().then((client: MongoClient) => {
          db.collection(this.class).updateOne({ '_id': this._id }, { '$set': attributesToAdd ? { ...attributesToAdd } : { ...this } }, async (err, result) => {
            if (err) {
              client.close();
              return reject(err);
            }
            client.close();
            await loadedClasses[this.class].where({ '_id': this._id }).then(result => {
              updateItSelf(this, result[0]);
              resolve(result);
            }, err => {
              reject(err);
            })
          });
        });
      } else {
        reject('Object never saved before');
      }
    });
  },
  save: function() {
    return new Promise((resolve, reject) => {
      for (let attribute of this) {
        if (loadedClasses[this.class][attribute]) {
          if (!loadedClasses[this.class][attribute]()) return reject(`${attribute} invalid`)
        }
      }
      // stablishConnection().then(async (client: MongoClient) => {
      //   if (!this._id) { // Saving
      //     let result = await loadedClasses[this.class].create(this).catch(err => {
      //       return reject(err)
      //     });
      //     resolve(result[0]);
      //   } else { // Updating
      //     let result = await this.update({ ...this }).catch(err => {
      //       return reject(err);
      //     });
      //     resolve(result);
      //   }
      // });
    });
  },
}

function updateItSelf(oldMe, newMe) {
  for (let key in newMe) {
    oldMe[key] = newMe[key];
  }
}

const loadedClasses = {}

export function Model(modelName, model): any {
  let obj = {};
  loadedClasses[modelName] = function(params) {
    for (let attribute in { ...model }) {
      if (!obj[attribute] && attribute != 'validations') {
        if (typeof(model[attribute]) == 'function') {
          this[attribute] = model[attribute]();
        } else if(typeof(model[attribute]) == 'object') {
          this[attribute] = model[attribute].default ? model[attribute].default : model[attribute].type();
        } else {
          this[attribute] = model[attribute];
        }
      }
    }

    /**
     * Append some Mongo helpers
     */
    for (let attribute in { ...mongoObjectMethods }) {
      if (!obj[attribute]) {
        // this[attribute] = mongoObjectMethods[attribute];
        Object.defineProperty(this, attribute, {
          enumerable: false,   // não enumerável
          configurable: false, // não configurável
          writable: false,     // não gravável
          value: mongoObjectMethods[attribute]
        });
      }
    }

    /**
     * The constructor params
     * when instantiating the object
     */
    if (!params) params = {};
    for(let param in { ...params }) {
      if (!obj[param]) this[param] = params[param];
    }

    Object.defineProperty(this, 'class', {
      enumerable: false,   // não enumerável
      configurable: false, // não configurável
      writable: false,     // não gravável
      value: modelName
    });
  }

  /**
   * Append the model validations
   */
  if (model.validations) {
    for (let attribute in model.validations) {
      if (!obj[attribute]) {
        loadedClasses[modelName][attribute] = model.validations[attribute];
      }
    }
  }

  /**
   * Append some Mongo helpers
   */
  for (let attribute in { ...mongoStaticsMethods }) {
    if (!obj[attribute]) {
      loadedClasses[modelName][attribute] = mongoStaticsMethods[attribute];
    }
  }

  /**
   * Add the class name
   */
  loadedClasses[modelName]['class'] = modelName;

  return loadedClasses[modelName];
}