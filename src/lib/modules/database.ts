import { MongoClient } from 'mongodb';
const packageJson = import('../../../package.json');
import { readdirSync } from "fs";
import { join } from "path";
import { logs } from './logs';

export let db;
let dbName;

let url = '';
const loadedClasses = {};

/**
 * If I set the validators functions on the class
 * this process would not be necessary
 */

// const models: Record<string, any> = {};
// const modelsDirectory = join(__dirname, `../../app/models`);

// function createValidations(db, callback) {
//   const capitalize = (s) => {
//     if (typeof s !== 'string') return '';
//     return s.charAt(0).toUpperCase() + s.slice(1);
//   };

//   const collections = readdirSync(modelsDirectory);
//   collections.forEach((collection, index) => {
//     models[collection.replace(/[$\.].*/, '').split(/_/g).map(partOfName => capitalize(partOfName)).join('')] = `${modelsDirectory}/${collection}`;
//   });

//   let obj = {};
//   for (let key in models) {
//     if (!obj[key]) {
//       db.createCollection(key.toString(), {
//         // 'validator': { 
//           // '$or': [
//           //   { 'phone': { '$type': "string" } },
//           //   { 'email': { '$regex': /@mongodb\.com$/ } },
//           //   { 'status': { '$in': [ "Unknown", "Incomplete" ] } }
//           // ]
//         // }
//       }, function(err, results) {
//         if (err) console.log(err);
//         callback();
//       });
//     }
//   }
// }

function stablishConnection() {
  return new Promise((resolve, reject) => {
    const client = new MongoClient(url, { useUnifiedTopology: true })
    client.connect(function(err) {
      if (err) {
        client.close();
        return reject(err);
      }

      db = client.db(dbName);
      resolve(client);
      // createValidations(db, () => {
      // })
    });
  });
}

export function dbConnect(mongoURL = `mongodb://localhost:27017`) {
  url = mongoURL;
  return new Promise((resolve, reject) => {
    packageJson.then(json => {
      dbName = json.name
      stablishConnection().then((client: MongoClient) => {
        client.close();
        logs.dbConnected();
        resolve();
      }, err => {
        reject(err);
      });
    })
  });
}

function updateItself(oldMe, newMe) {
  for (const key in newMe) {
    oldMe[key] = newMe[key];
  }
}

const mongoStaticsMethods = {
  create: function(object) {
    return new Promise((resolve, reject) => {

      /**
       * Model validations
       */
      for (let attribute in { ...object }) {
        if (loadedClasses[object.class][attribute]) {
          if (!loadedClasses[object.class][attribute](object[attribute])) return reject(`Invalid attribute: ${attribute}`)
        }
      }

      stablishConnection().then((client: MongoClient) => {
        if (!(object instanceof loadedClasses[this.class])) object = new loadedClasses[this.class](object);
        const date = new Date();
        object['createdAt'] = `${date.toDateString()} ${date.toTimeString()}`;
        object['updatedAt'] = `${date.toDateString()} ${date.toTimeString()}`;
        db.collection(this.class).insertOne(object, function(err, result) {
          if (err) {
            client.close();
            return reject(err);
          }
          client.close();
          updateItself(object, result.ops[0]);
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
    if (expression) {
      return new Promise((resolve, reject) => {
        stablishConnection().then((client: MongoClient) => {
          db.collection(this.class).find(expression).toArray((err, result) => {
            if (err) {
              client.close();
              return reject(err);
            }
            client.close();
            const objs: Record<string, any>[] = []
            for(const item of result) {
              if (item) objs.push(new loadedClasses[this.class](item))
            }
            resolve(objs);
          });
        });
      });
    } else {
      return [];
    }
  },
  anyOf: function(...expressions) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).find({ '$or': expressions }).toArray((err, result) => {
          if (err) {
            client.close();
            return reject(err);
          }
          client.close();
          const objs: Record<string, any>[] = []
          for(const item of result) {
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

        /**
         * Model validations
         */
        for (let attribute in { ...attributesToAdd }) {
          if (loadedClasses[this.class][attribute]) {
            if (!loadedClasses[this.class][attribute](attributesToAdd[attribute])) return reject(`Invalid attribute: ${attribute}`)
          }
        }

        stablishConnection().then((client: MongoClient) => {
          const updated = attributesToAdd ? { ...attributesToAdd } : { ...this }
          const date = new Date();
          updated['updatedAt'] = `${date.toDateString()} ${date.toTimeString()}`;
          db.collection(this.class).updateOne({ '_id': this._id }, { '$set': updated }, async (err, result) => {
            if (err) {
              client.close();
              return reject(err);
            }
            client.close();
            await loadedClasses[this.class].where({ '_id': this._id }).then(result => {
              updateItself(this, result[0]);
              resolve(result);
            }, err => {
              reject(err);
            })
          });
        });
      } else {
        reject('Object not found in DB');
      }
    });
  },
  save: function() {
    return new Promise(async (resolve, reject) => {
      if (!this._id) { // Saving
        let error;
        let result = await loadedClasses[this.class].create(this).catch(err => {
          error = err;
        });
        if (error) reject(error);
        else resolve(result[0]);
      } else { // Updating
        let error;
        let result = await this.update({ ...this }).catch(err => {
          error = err;
        });
        if (error) reject(error);
        else resolve(result);
      }
    });
  },
}

export function Model(modelName, model): any {
  const obj = {};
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
    for (const attribute in { ...mongoObjectMethods }) {
      if (!obj[attribute]) {
        Object.defineProperty(this, attribute, {
          enumerable: false,
          configurable: false,
          writable: false,
          value: mongoObjectMethods[attribute]
        });
      }
    }

    /**
     * The constructor params
     * when instantiating the object
     */
    if (!params) params = {};
    for(const param in { ...params }) {
      if (!obj[param]) this[param] = params[param];
    }

    /**
     * Setting the object's class
     */
    Object.defineProperty(this, 'class', {
      enumerable: false,
      configurable: false,
      writable: false,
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
  for (const attribute in { ...mongoStaticsMethods }) {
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