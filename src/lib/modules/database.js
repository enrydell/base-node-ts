const { MongoClient, ObjectId } = require('mongodb');
const packageJson = require('../../../package.json');
const { readdirSync } = require("fs");
const { join } = require("path");
const { logs } = require('./logs');
const { isObjectEmpty, stringToISOStringDate } = require('./helpers');

let db, dbName, isConsole, url = '';

const loadedClasses = {};

const models = [];
const modelsDirectory = join(__dirname, `../../app/models`);

function isRunningOnConsole() {
  return isConsole;
}

async function attachValidations(key, schema) {
  return new Promise(resolve => {
    if (schema.required.length == 0) delete schema.required;
    db.listCollections().toArray(function(err, collections) {
      if (collections.map(coll => coll.name).indexOf(key.toString()) > -1) {
        db.command({
          collMod: key.toString(),
          validator: {
            $jsonSchema: schema
          }
        }, function(err, results) {
          if (err) console.log(err);
          resolve();
        });
      } else {
        db.createCollection(key.toString(), {
          'validator': { 
            $jsonSchema: schema
            // '$or': [
            //   { 'phone': { '$type': "string" } },
            //   { 'email': { '$regex': /@mongodb\.com$/ } },
            //   { 'status': { '$in': [ "Unknown", "Incomplete" ] } }
            // ]
          }
        }, function(err, results) {
          if (err) console.log(err);
          resolve();
        });
      }
    })
  });
}

async function createValidations(db) {
  return new Promise(async (resolve, reject) => {
    const capitalize = (s) => {
      if (typeof s !== 'string') return '';
      return s.charAt(0).toUpperCase() + s.slice(1);
    };
  
    const collections = readdirSync(modelsDirectory);
    collections.forEach((collection, index) => {
      models.push({[capitalize(collection.replace(/[$\.].*/, ''))]: `${modelsDirectory}/${collection.replace(/[$\.].*/, '')}`});
    });

    let promises = [];
    for await (let object of models) {
      for await (let key of Object.keys(object)) {
        const importedClass = require(object[key])
        let properties = {};
        let required = [];
        const model = importedClass[key];
        for (let schemaKey of Object.keys(model.schema)) {
          if (schemaKey != 'validations') {
            const newPropertie = {};
            if (
              schemaKey != 'relationships' &&
              schemaKey != 'belongsTo'
            ) {
              newPropertie[schemaKey] = {};
              if (typeof(model.schema[schemaKey]) == 'object') {
                if (new model.schema[schemaKey].type() instanceof Date) {
                  newPropertie[schemaKey].bsonType = 'date';
                } else {
                  const type = model.schema[schemaKey].type().constructor.name.toLowerCase()
                  switch (type) {
                    case 'number':
                      newPropertie[schemaKey].type = 'number';
                      break;
                    case 'boolean':
                      newPropertie[schemaKey].bsonType = 'bool';
                      break;
                    default:
                      newPropertie[schemaKey].bsonType = type
                  }
                }
                for (let key in model.schema[schemaKey]) {
                  if (key !== 'type' &&
                      key !== 'default' &&
                      key !== 'required') {
                    newPropertie[schemaKey][key] = model.schema[schemaKey][key];
                  }
                }
                if (model.schema[schemaKey].required) required.push(schemaKey);
              } else if (new model.schema[schemaKey]() instanceof Date) {
                newPropertie[schemaKey].bsonType = 'date';
              } else {
                const type = model.schema[schemaKey]().constructor.name.toLowerCase()
                switch (type) {
                  case 'number':
                    newPropertie[schemaKey].type = 'number';
                    break;
                  case 'boolean':
                    newPropertie[schemaKey].bsonType = 'bool';
                    break;
                  default:
                    newPropertie[schemaKey].bsonType = type
                }
              }
              properties[schemaKey] = newPropertie[schemaKey];
            } else {
              switch (schemaKey) {
                case 'relationships':
                  for (const relation of model.schema.relationships) {
                    if (relation.oneToOne) {
                      if (relation.required) {
                        properties[`${relation.model.toLowerCase()}_id`] = { bsonType: 'objectId' };
                        required.push(`${relation.model.toLowerCase()}_id`);
                      }
                    } else {
                      if (relation.required) {
                        properties[`${relation.model.toLowerCase()}_ids`] = { bsonType: ['objectId'] };
                        required.push(`${relation.model.toLowerCase()}_ids`);
                      }
                    }
                  }
                  break;
                case 'belongsTo':
                  for (const belongging of model.schema.belongsTo) {
                    properties[`${belongging.toLowerCase()}_id`] = { bsonType: 'objectId' };
                    let requestedModel = models.filter(model => model[belongging])[0];
                    let requestedModelRelations = (require(requestedModel[belongging]))[belongging].schema.relationships;
                    if (
                      loadedClasses[belongging] &&
                      loadedClasses[belongging].schema.relationships.filter(relation => relation.model == model.class).length != 0 &&
                      loadedClasses[belongging].schema.relationships.filter(relation => relation.model == model.class)[0].required
                    ) required.push(`${belongging.toLowerCase()}_id`);
                    else if (
                      requestedModelRelations.filter(relation => relation.model == model.class).length != 0 &&
                      requestedModelRelations.filter(relation => relation.model == model.class).required
                    ) required.push(`${belongging.toLowerCase()}_id`);
                  }
                  break;
              }
            }
          }
          if (Object.keys(model.schema).indexOf(schemaKey) == Object.keys(model.schema).length - 1) {
            const modelSchema = {
              bsonType: "object",
              required,
              properties
            };
            promises.push(attachValidations(key, modelSchema));
          }
        }
      }
    }
    Promise.all(promises).then(() => {
      resolve();
    })
  });
}

function stablishConnection() {
  return new Promise((resolve, reject) => {
    const client = new MongoClient(url, { useUnifiedTopology: true })
    client.connect(function(err) {
      if (err) {
        client.close();
        return reject({name: err.name, message: err.errmsg});
      }

      db = client.db(dbName);
      resolve(client);
    });
  });
}

exports.dbConnect = function(mongoURL, isOnConsole = false) {
  url = mongoURL;
  isConsole = isOnConsole;
  return new Promise((resolve, reject) => {
    dbName = packageJson.name
    stablishConnection().then(client => {
      createValidations(db).then(_ => {
        client.close();
        if (!isRunningOnConsole()) logs.dbConnected();
        else console.log('Connected to the database');
        resolve();
      });
    }, err => {
      reject(err);
    });
  });
}

function updateItself(oldMe, newMe) {
  for (const key in newMe) {
    if (newMe[key] instanceof Date) oldMe[key] = new Date(newMe[key]);
    else oldMe[key] = newMe[key];
  }
}

const mongoStaticsMethods = {
  create: function(object, runValidations = true) {
    return new Promise((resolve, reject) => {
      if (!(object instanceof loadedClasses[this.class])) object = new loadedClasses[this.class](object);

      /**
       * Convert date strings to type Date
       */
      for (let attribute in { ...object }) {
        if (loadedClasses[this.class].schema[attribute]) {
          if (!(object[attribute] instanceof Date)) {
            if (typeof(loadedClasses[object.class].schema[attribute]) == 'object') {
              if (new loadedClasses[object.class].schema[attribute].type() instanceof Date) object[attribute] = new Date(stringToISOStringDate(object[attribute]));
            } else {
              if (new loadedClasses[object.class].schema[attribute]() instanceof Date) object[attribute] = new Date(stringToISOStringDate(object[attribute]));
            }
          }
        }
      }

      /**
       * Model validations
       */
      if (runValidations) {
        for (let attribute in { ...object }) {
          if (loadedClasses[object.class].validations[attribute]) {
            if (!loadedClasses[object.class].validations[attribute](object[attribute])) {
              if(!isRunningOnConsole()) logs.error({ message: `${attribute.toUpperCase()} invalid` });
              else console.log(`${attribute.toUpperCase()} invalid`);
              return reject();
            }
          }
        }
      }

      stablishConnection().then(async client => {
        const date = new Date();
        object['createdAt'] = date;
        object['updatedAt'] = date;
        if (!isRunningOnConsole()) logs.mongdodb(`INSERT ${this.class} ${JSON.stringify(object)}`);
        db.collection(this.class).find({ '_id': ObjectId(this._id) }).toArray((err, result) => {
          if (err) {
            client.close();
            return reject({name: err.name, message: err.errmsg});
          }
          if (result.length == 0) {
            db.collection(this.class).insertOne(object, function(err, result) {
              if (err) {
                console.log(err)
                client.close();
                return reject({name: err.name, message: err.errmsg});
              }






              client.close();
              updateItself(object, result.ops[0]);
              resolve(true);
            });
          } else {
            return reject('Object already on DB, please use .update() instead');
          }
        });
      });
    });
  },
  delete: function(object) {
    return new Promise((resolve, reject) => {
      stablishConnection().then(client => {
        if (!isRunningOnConsole()) logs.mongdodb(`DELETE ${object.class} ${JSON.stringify({ "_id": ObjectId(object._id) })}`);
        db.collection(this.class).deleteOne({ "_id": ObjectId(object._id) }, function(err, result) {
          if (err) {
            client.close();
            return reject({name: err.name, message: err.errmsg});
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
      stablishConnection().then(client => {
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
        stablishConnection().then(client => {
          const parsedExpression = {};
          for (const key in { ...expression }) {
            if (key == "_id") parsedExpression["_id"] = ObjectId(expression[key]);
            else parsedExpression[key] = expression[key];
          }
          if (!isRunningOnConsole()) logs.mongdodb(`FIND ${this.class} ${JSON.stringify(parsedExpression)}`);
          db.collection(this.class).find(parsedExpression).toArray((err, result) => {
            if (err) {
              client.close();
              return reject({name: err.name, message: err.errmsg});
            }
            client.close();
            const objs = []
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
      stablishConnection().then(client => {
        if (!isRunningOnConsole()) logs.mongdodb(`FIND ${this.class} {}`);
        db.collection(this.class).find().toArray((err, result) => {
          if (err) {
            client.close();
            return reject({name: err.name, message: err.errmsg});
          }
          client.close();
          const objs = []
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
      const parsedExpression = [];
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
      stablishConnection().then(client => {
        if (!isRunningOnConsole()) logs.mongdodb(`ANY OF ${this.class} ${JSON.stringify(parsedExpression)}`);
        db.collection(this.class).find({ $or: parsedExpression }).toArray((err, result) => {
          if (err) {
            client.close();
            return reject({name: err.name, message: err.errmsg});
          }
          client.close();
          const objs = []
          for(const item of result) {
            if (item) objs.push(new loadedClasses[this.class](item))
          }
          resolve(objs);
        });
      });
    });
  },
}

function updateAllBelongsToReferences(object) {
  return new Promise(resolve => {
    for (const relation of loadedClasses[object.class].schema.belongsTo) {
      console.log('STARTED')
      const relationship = loadedClasses[relation].schema.relationships.filter(rel => rel.model == object.class);
      if (relationship.length == 1 && relationship[0].oneToOne) {
        db.collection(relation).find({ [`${object.class.toLowerCase()}_id`]: ObjectId(object._id) }).toArray(async function(err, result) {
          // for (const item of result) {
          if (result.length > 0) {
            for (let index = 0; index < result.length; index++) {
              const item = result[index];
              console.log(item)
              // await db.command({
              //   findAndModify: relation,
              //   query: { _id: ObjectId(item._id) },
              //   update: { '$set': { [`${object.class.toLowerCase()}_id`]: '' } },
              //   bypassDocumentValidation: true
              // })
              // promises.push(db.command({
              //   findAndModify: relation,
              //   query: { _id: ObjectId(item._id) },
              //   update: { '$set': { [`${object.class.toLowerCase()}_id`]: '' } },
              //   bypassDocumentValidation: true
              // }))
              db.command({
                findAndModify: relation,
                query: { _id: ObjectId(item._id) },
                update: { '$set': { [`${object.class.toLowerCase()}_id`]: '' } },
                bypassDocumentValidation: true
              }, () => {
                console.log(index)
                if (index == result.length - 1) resolve()
              })
            }
          } else {
            resolve()
          }
          // console.log(promises)
          // Promise.all(promises).then(_ => {
          //   console.log('FINISHED')
          //   resolve()
          // }, err => console.log(err))
        })
      }
    }
  })
  console.log('FINISHED AAAAAAAAAAH')
  // return true
}

const mongoObjectMethods = {
  update: function(attributesToAdd, runValidations = true) {
    return new Promise((resolve, reject) => {
      /**
       * Model validations
       */
      if (runValidations) {
        for (let attribute in { ...attributesToAdd }) {
          if (loadedClasses[this.class].validations[attribute]) {
            if (!loadedClasses[this.class].validations[attribute](attributesToAdd[attribute])) {
              if(!isConsole) logs.error({ message: `${attribute.toUpperCase()} invalid` });
              else console.log(`${attribute.toUpperCase()} invalid`);
              return reject();
            }
          }
        }
      }

      stablishConnection().then(client => {
        const updated = attributesToAdd ? { ...attributesToAdd } : { ...this }
        const date = new Date();
        updated['updatedAt'] = date;
        /**
         * Convert date strings to type Date
         */
        for (let attribute in { ...updated }) {
          if (loadedClasses[this.class].schema[attribute]) {
            if (!(updated[attribute] instanceof Date)) {
              if (typeof(loadedClasses[this.class].schema[attribute]) == 'object') {
                if (new loadedClasses[this.class].schema[attribute].type() instanceof Date) updated[attribute] = new Date(stringToISOStringDate(updated[attribute]));
              } else {
                if (new loadedClasses[this.class].schema[attribute]() instanceof Date) updated[attribute] = new Date(stringToISOStringDate(updated[attribute]));
              }
            }
          }
        }
        const updatedObjectToLog = { ...updated };
        delete updatedObjectToLog['updatedAt'];
        if (!isRunningOnConsole()) logs.mongdodb(`UPDATE ${this.class} ${JSON.stringify({ _id: ObjectId(this._id) })} ${JSON.stringify(updatedObjectToLog)}`);
        db.collection(this.class).updateOne({ '_id': ObjectId(this._id) }, { '$set': updated }, async (err, result) => {
          if (err) {
            console.log('The object may not be in DB yet, please use .save() instead');
            client.close();
            return reject({name: err.name, message: err.errmsg});
          }

          if (loadedClasses[this.class].schema.belongsTo) {
            if (await updateAllBelongsToReferences(this)) {
              client.close();
              await loadedClasses[this.class].where({ '_id': ObjectId(this._id) }).then(result => {
                updateItself(this, result[0]);
                resolve(true);
              }, err => {
                reject(err);
              })
            }
          } else {
            client.close();
            await loadedClasses[this.class].where({ '_id': ObjectId(this._id) }).then(result => {
              updateItself(this, result[0]);
              resolve(true);
            }, err => {
              reject(err);
            })
          }
        });
      });
    });
  },
  save: function(runValidations = true) {
    return new Promise(async (resolve, reject) => {
      await loadedClasses[this.class].where({ '_id': ObjectId(this._id) }).then(async result => {
        if (result.length == 0) { // Saving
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
      }, err => {
        reject(err);
      })
    });
  },
  delete: function() {
    return new Promise(async (resolve, reject) => {
      let error;
      let result = await loadedClasses[this.class].delete(this).catch(err => {
        error = err;
      });
      if (error) reject(error);
      else {
        resolve(result);
      }
    });
  },
}

exports.Model = function(modelName, model) {
  const obj = {};
  loadedClasses[modelName] = function(params) {
    for (let attribute in { ...model }) {
      if (
        !obj[attribute] &&
        attribute != 'validations' &&
        attribute != 'relationships' &&
        attribute != 'belongsTo'
      ) {
        if (typeof(model[attribute]) == 'function') {
          this[attribute] = model[attribute]();
        } else if(typeof(model[attribute]) == 'object') {
          if (new model[attribute].type() instanceof Date) {
            this[attribute] = model[attribute].default ? new model[attribute].type(stringToISOStringDate(model[attribute].default)) : model[attribute].type();
          } else {
            this[attribute] = model[attribute].default ? model[attribute].default : model[attribute].type();
          }
        } else {
          this[attribute] = model[attribute];
        }
      }
    }

    /**
     * Append _id
     */
    this._id = ObjectId();

    /**
     * Append model relations
     */
    if (model.relationships) {
      for (const relation of model.relationships) {
        if (!relation.embeddable) {

          /**
           * This might be useful on and embeddable scenario
           */
          // this[relation.model.toLowerCase()] = relation.oneToOne ? new loadedClasses[relation.model]() : [new loadedClasses[relation.model]()]

          if (relation.oneToOne) {
            this[`${relation.model.toLowerCase()}_id`] = '';
  
          } else {
            this[`${relation.model.toLowerCase()}_ids`] =  [];
          }
        }
      }
    }

    /**
     * Append belonggings
     */
    if (model.belongsTo) {
      for (const relation of model.belongsTo) {
        this[`${relation.toLowerCase()}_id`] = '';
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
  loadedClasses[modelName].validations = {};
  if (model.validations) {
    loadedClasses[modelName].validations = model.validations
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

  /**
   * Append the model schema
   */
  loadedClasses[modelName].schema = model;

  return loadedClasses[modelName];
}