import { MongoClient, ObjectId } from 'mongodb';
const packageJson = import('../../../package.json');
import { readdirSync } from "fs";
import { join } from "path";
import { logs } from './logs';
import { isObjectEmpty } from '../../config/prototypes';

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
  create: function(object, runValidations = true) {
    return new Promise((resolve, reject) => {

      /**
       * Model validations
       */
      if (runValidations) {
        for (let attribute in { ...object }) {
          if (loadedClasses[object.class][attribute]) {
            if (!loadedClasses[object.class][attribute](object[attribute])) {
              logs.error({ message: `${attribute.toUpperCase()} invalid` });
              return reject();
            }
          }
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
          resolve(true);
        });
      });
    });
  },
  delete: function(object) {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).deleteOne({ "_id": ObjectId(object._id) }, function(err, result) {
          if (err) {
            client.close();
            return reject(err);
          }
          delete object._id;
          client.close();
          resolve(true);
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
          resolve(true);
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
          const parsedExpression = {};
          for (const key in { ...expression }) {
            if (key == "_id") parsedExpression["_id"] = ObjectId(expression[key]);
            else parsedExpression[key] = expression[key];
          }
          db.collection(this.class).find(parsedExpression).toArray((err, result) => {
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
  all: function() {
    return new Promise((resolve, reject) => {
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).find().toArray((err, result) => {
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
  anyOf: function(...expressions) {
    return new Promise((resolve, reject) => {
      const parsedExpression: Object[] = [];
      for (const object of expressions) {
        const parsedObject = {}
        for (const key in { ...object }) {
          if (object[key]) {
            if (key == "_id") parsedObject["_id"] = ObjectId(object[key]);
            else parsedObject[key] = object[key];
          }
        }
        if (!isObjectEmpty(parsedObject)) {
          parsedExpression.push(parsedObject);
        }
      }
      stablishConnection().then((client: MongoClient) => {
        db.collection(this.class).find({ $or: parsedExpression }).toArray((err, result) => {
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
  update: function(attributesToAdd, runValidations = true) {
    return new Promise((resolve, reject) => {
      if (this._id) {

        /**
         * Model validations
         */
        if (runValidations) {
          for (let attribute in { ...attributesToAdd }) {
            if (loadedClasses[this.class][attribute]) {
              if (!loadedClasses[this.class][attribute](attributesToAdd[attribute])) {
                logs.error({ message: `${attribute.toUpperCase()} invalid` });
                return reject();
              }
            }
          }
        }

        stablishConnection().then((client: MongoClient) => {
          const updated = attributesToAdd ? { ...attributesToAdd } : { ...this }
          const date = new Date();
          updated['updatedAt'] = `${date.toDateString()} ${date.toTimeString()}`;
          db.collection(this.class).updateOne({ '_id': ObjectId(this._id) }, { '$set': updated }, async (err, result) => {
            if (err) {
              client.close();
              return reject(err);
            }
            client.close();
            await loadedClasses[this.class].where({ '_id': ObjectId(this._id) }).then(result => {
              updateItself(this, result[0]);
              resolve(true);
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
  save: function(runValidations = true) {
    return new Promise(async (resolve, reject) => {
      if (!this._id) { // Saving
        let error;
        let result = await loadedClasses[this.class].create(this, runValidations).catch(err => {
          error = err;
        });
        if (error) reject(error);
        else resolve(result);
      } else { // Updating
        let error;
        let result = await this.update({ ...this }, runValidations).catch(err => {
          error = err;
        });
        if (error) reject(error);
        else resolve(result);
      }
    });
  },
  delete: function() {
    return new Promise(async (resolve, reject) => {
      if (this._id) { // In DB
        let error;
        let result = await loadedClasses[this.class].delete(this).catch(err => {
          error = err;
        });
        if (error) reject(error);
        else {
          delete this._id;
          resolve(result);
        }
      } else { // Not in DB
        resolve(true);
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