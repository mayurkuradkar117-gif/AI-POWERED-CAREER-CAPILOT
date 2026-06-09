const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const dbPath = path.join(__dirname, '../../uploads/mock_db.json');

// Initialize database file if it doesn't exist
const initDb = () => {
  const uploadsDir = path.dirname(dbPath);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(
      dbPath, 
      JSON.stringify({ users: [], profiles: [], resumes: [], roadmaps: [] }, null, 2)
    );
  }
};

const readDb = () => {
  initDb();
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading mock DB file, returning empty lists:', err.message);
    return { users: [], profiles: [], resumes: [], roadmaps: [] };
  }
};

const writeDb = (data) => {
  initDb();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing mock DB file:', err.message);
  }
};

// Simple ID generator (simulating MongoDB ObjectId)
const generateId = () => {
  return Math.random().toString(16).substring(2, 10) +
         Math.random().toString(16).substring(2, 10) +
         Math.random().toString(16).substring(2, 10);
};

// Wrap document with mongoose-like helpers
function wrapDoc(collectionName, doc) {
  if (!doc) return doc;
  
  // Clone doc to avoid mutating cache directly
  const wrapped = JSON.parse(JSON.stringify(doc));
  
  // Add mongoose-like _id string properties and id alias
  if (wrapped._id) {
    wrapped.id = wrapped._id.toString();
  }

  // Add .save() method
  wrapped.save = async function() {
    const db = readDb();
    
    // Hash password if saving a user and it is not already hashed
    if (collectionName === 'users' && this.password && !this.password.startsWith('$2a$')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }

    const index = db[collectionName].findIndex(item => item._id === this._id);
    
    // Extract plain fields (removing functions)
    const plain = {};
    for (const key of Object.keys(this)) {
      if (typeof this[key] !== 'function') {
        plain[key] = this[key];
      }
    }

    if (index !== -1) {
      db[collectionName][index] = plain;
    } else {
      db[collectionName].push(plain);
    }
    
    writeDb(db);
    return this;
  };

  // Add matchPassword for users
  if (collectionName === 'users') {
    wrapped.matchPassword = async function(enteredPassword) {
      return await bcrypt.compare(enteredPassword, this.password);
    };
  }

  // Add subdocument helper .id() for topics and tasks in roadmaps
  if (collectionName === 'roadmaps') {
    if (wrapped.topics && Array.isArray(wrapped.topics)) {
      wrapped.topics = wrapped.topics.map(topic => {
        const topicWrapped = { ...topic };
        if (topic.tasks && Array.isArray(topic.tasks)) {
          topic.tasks = topic.tasks.map(task => ({ ...task }));
          // Add .id() on tasks array
          topicWrapped.tasks.id = function(id) {
            return this.find(t => t._id === id);
          };
        }
        return topicWrapped;
      });
      // Add .id() on topics array
      wrapped.topics.id = function(id) {
        return this.find(t => t._id === id);
      };
    }
  }

  return wrapped;
}

// Chainable mock query builder
class MockQuery {
  constructor(collectionName, execFn) {
    this.collectionName = collectionName;
    this.execFn = execFn;
    this._sortField = null;
    this._sortOrder = 1;
    this._selectFields = null;
  }

  sort(sortObj) {
    if (typeof sortObj === 'string') {
      if (sortObj.startsWith('-')) {
        this._sortField = sortObj.substring(1);
        this._sortOrder = -1;
      } else {
        this._sortField = sortObj;
        this._sortOrder = 1;
      }
    } else if (typeof sortObj === 'object') {
      const keys = Object.keys(sortObj);
      if (keys.length > 0) {
        this._sortField = keys[0];
        this._sortOrder = sortObj[keys[0]];
      }
    }
    return this;
  }

  select(selectStr) {
    this._selectFields = selectStr;
    return this;
  }

  // Make it thenable so it acts like a Promise (allowing await query)
  async then(onFulfilled, onRejected) {
    try {
      let result = await this.exec();
      return onFulfilled(result);
    } catch (err) {
      if (onRejected) return onRejected(err);
      throw err;
    }
  }

  async exec() {
    let result = this.execFn();
    
    // Apply sorting
    if (this._sortField && Array.isArray(result)) {
      result.sort((a, b) => {
        let valA = a[this._sortField];
        let valB = b[this._sortField];
        
        let comparison = 0;
        if (valA instanceof Date || (!isNaN(Date.parse(valA)) && typeof valA === 'string')) {
          comparison = new Date(valA) - new Date(valB);
        } else if (typeof valA === 'string') {
          comparison = valA.localeCompare(valB);
        } else if (valA !== undefined && valB !== undefined) {
          comparison = valA - valB;
        }
        return comparison * this._sortOrder;
      });
    }

    // Apply selection / projection
    if (this._selectFields && result) {
      const isExclude = this._selectFields.startsWith('-');
      const fields = this._selectFields.replace('-', '').split(' ').map(f => f.trim()).filter(f => f);
      
      const projectDoc = (doc) => {
        const projected = { ...doc };
        if (isExclude) {
          fields.forEach(f => delete projected[f]);
        } else {
          Object.keys(projected).forEach(k => {
            if (!fields.includes(k) && k !== '_id') {
              delete projected[k];
            }
          });
        }
        return projected;
      };

      if (Array.isArray(result)) {
        result = result.map(doc => projectDoc(doc));
      } else {
        result = projectDoc(result);
      }
    }

    // Wrap with mongoose helpers
    if (Array.isArray(result)) {
      return result.map(doc => wrapDoc(this.collectionName, doc));
    } else {
      return wrapDoc(this.collectionName, result);
    }
  }
}

// Mock model operations
const mockModels = {};

const getMockModel = (collectionName) => {
  if (mockModels[collectionName]) {
    return mockModels[collectionName];
  }

  const model = {
    collectionName,
    find(query = {}) {
      return new MockQuery(collectionName, () => {
        const db = readDb();
        return db[collectionName].filter(item => {
          return Object.keys(query).every(key => {
            if (query[key] && typeof query[key] === 'object' && query[key]._id) {
              return item[key] === query[key]._id.toString();
            }
            return item[key] === query[key];
          });
        });
      });
    },
    findOne(query = {}) {
      return new MockQuery(collectionName, () => {
        const db = readDb();
        return db[collectionName].find(item => {
          return Object.keys(query).every(key => {
            if (query[key] && typeof query[key] === 'object' && query[key]._id) {
              return item[key] === query[key]._id.toString();
            }
            return item[key] === query[key];
          });
        });
      });
    },
    findById(id) {
      return new MockQuery(collectionName, () => {
        const db = readDb();
        const idStr = id ? id.toString() : '';
        return db[collectionName].find(item => item._id === idStr);
      });
    },
    async create(doc) {
      const db = readDb();
      const newDoc = JSON.parse(JSON.stringify(doc));
      newDoc._id = generateId();
      newDoc.createdAt = new Date().toISOString();

      if (collectionName === 'users' && newDoc.password) {
        const salt = await bcrypt.genSalt(10);
        newDoc.password = await bcrypt.hash(newDoc.password, salt);
      }

      if (collectionName === 'roadmaps') {
        if (newDoc.topics && Array.isArray(newDoc.topics)) {
          newDoc.topics.forEach(topic => {
            topic._id = generateId();
            if (topic.tasks && Array.isArray(topic.tasks)) {
              topic.tasks.forEach(task => {
                task._id = generateId();
              });
            }
          });
        }
      }

      if (collectionName === 'profiles') {
        if (newDoc.experience && Array.isArray(newDoc.experience)) {
          newDoc.experience.forEach(exp => {
            exp._id = generateId();
          });
        }
        if (newDoc.education && Array.isArray(newDoc.education)) {
          newDoc.education.forEach(edu => {
            edu._id = generateId();
          });
        }
      }

      db[collectionName].push(newDoc);
      writeDb(db);
      return wrapDoc(collectionName, newDoc);
    },
    findOneAndUpdate(query, update, options = {}) {
      return new MockQuery(collectionName, () => {
        const db = readDb();
        const index = db[collectionName].findIndex(item => {
          return Object.keys(query).every(key => {
            if (query[key] && typeof query[key] === 'object' && query[key]._id) {
              return item[key] === query[key]._id.toString();
            }
            return item[key] === query[key];
          });
        });

        if (index === -1) {
          return null;
        }

        const doc = db[collectionName][index];
        const updateObj = update.$set || update;
        
        Object.keys(updateObj).forEach(key => {
          doc[key] = updateObj[key];
        });

        doc.updatedAt = new Date().toISOString();
        writeDb(db);
        return doc;
      });
    }
  };

  mockModels[collectionName] = model;
  return model;
};

// Dynamic Mongoose model wrapper/proxy
const getModel = (collectionName, mongooseModel) => {
  return new Proxy(mongooseModel, {
    construct(target, args) {
      if (mongoose.connection.readyState === 1) {
        return Reflect.construct(target, args);
      }
      
      const doc = args[0] || {};
      if (!doc._id) {
        doc._id = generateId();
      }
      return wrapDoc(collectionName, doc);
    },
    get(target, prop, receiver) {
      // If MongoDB is connected, delegate to Mongoose
      if (mongoose.connection.readyState === 1) {
        return Reflect.get(target, prop, receiver);
      }
      
      // Otherwise, use our mock model fallback
      const mockModel = getMockModel(collectionName);
      if (prop in mockModel) {
        return mockModel[prop];
      }
      
      return Reflect.get(target, prop, receiver);
    }
  });
};

module.exports = {
  getModel,
  readDb,
  writeDb
};
