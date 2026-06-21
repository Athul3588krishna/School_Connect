const bcrypt = require('bcryptjs');

global.inMemoryDb = global.inMemoryDb || {
  User: [],
  Class: [],
  Attendance: [],
  Grade: []
};

const populateItem = (item, path) => {
  if (!item) return item;
  const newItem = { ...item };

  const getPathString = (p) => typeof p === 'string' ? p : p.path;
  const actualPath = getPathString(path);

  if (actualPath === 'parent' && newItem.parent) {
    const parentId = newItem.parent._id || newItem.parent;
    newItem.parent = global.inMemoryDb.User.find(u => u._id.toString() === parentId.toString()) || newItem.parent;
  }
  if (actualPath === 'children' && newItem.children) {
    newItem.children = newItem.children.map(childId => {
      const cid = childId._id || childId;
      return global.inMemoryDb.User.find(u => u._id.toString() === cid.toString()) || childId;
    });
  }
  if (actualPath === 'faculty' && newItem.faculty) {
    const facId = newItem.faculty._id || newItem.faculty;
    newItem.faculty = global.inMemoryDb.User.find(u => u._id.toString() === facId.toString()) || newItem.faculty;
  }
  if (actualPath === 'students' && newItem.students) {
    newItem.students = newItem.students.map(stuId => {
      const sid = stuId._id || stuId;
      return global.inMemoryDb.User.find(u => u._id.toString() === sid.toString()) || stuId;
    });
  }
  if (actualPath === 'classId' && newItem.classId) {
    const clId = newItem.classId._id || newItem.classId;
    newItem.classId = global.inMemoryDb.Class.find(c => c._id.toString() === clId.toString()) || newItem.classId;
  }

  return newItem;
};

class QueryChain {
  constructor(data) {
    this.data = JSON.parse(JSON.stringify(data)); // clone to snapshot
  }

  populate(path) {
    if (!path) return this;
    if (Array.isArray(this.data)) {
      this.data = this.data.map(item => populateItem(item, path));
    } else if (this.data) {
      this.data = populateItem(this.data, path);
    }
    return this;
  }

  select() {
    return this;
  }

  sort(fields) {
    if (!Array.isArray(this.data) || !fields) return this;
    // Simple mock sort implementation for specific fields
    const sortField = typeof fields === 'string' ? fields.replace('-', '') : Object.keys(fields)[0];
    const descending = typeof fields === 'string' ? fields.startsWith('-') : fields[sortField] === -1;

    this.data.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      
      if (sortField === 'date' || sortField === 'createdAt') {
        valA = new Date(valA);
        valB = new Date(valB);
      }

      if (valA < valB) return descending ? 1 : -1;
      if (valA > valB) return descending ? -1 : 1;
      return 0;
    });

    return this;
  }

  then(onResolve, onReject) {
    // Add comparePassword to user object if returned in query
    const injectUserMethods = (item) => {
      if (!item) return item;
      if (item.email && !item.comparePassword) {
        item.comparePassword = async function (enteredPassword) {
          return await bcrypt.compare(enteredPassword, this.password);
        };
      }
      return item;
    };

    let result = this.data;
    if (Array.isArray(result)) {
      result = result.map(injectUserMethods);
    } else {
      result = injectUserMethods(result);
    }

    return Promise.resolve(result).then(onResolve, onReject);
  }
}

module.exports = (modelName) => {
  const getCollection = () => global.inMemoryDb[modelName];

  return {
    modelName,

    find(query = {}) {
      let items = getCollection();
      
      // Basic query filter matching
      if (Object.keys(query).length > 0) {
        items = items.filter(item => {
          return Object.keys(query).every(key => {
            const queryVal = query[key];
            const itemVal = item[key];

            if (queryVal && typeof queryVal === 'object' && queryVal.$in) {
              const inArr = queryVal.$in.map(val => val.toString());
              return inArr.includes((itemVal?._id || itemVal || '').toString());
            }

            if (itemVal && itemVal._id) {
              return itemVal._id.toString() === (queryVal?._id || queryVal || '').toString();
            }

            return (itemVal || '').toString() === (queryVal || '').toString();
          });
        });
      }

      return new QueryChain(items);
    },

    findOne(query = {}) {
      const items = getCollection();
      const match = items.find(item => {
        return Object.keys(query).every(key => {
          const queryVal = query[key];
          const itemVal = item[key];
          
          if (itemVal && itemVal._id) {
            return itemVal._id.toString() === (queryVal?._id || queryVal || '').toString();
          }

          return (itemVal || '').toString() === (queryVal || '').toString();
        });
      });
      return new QueryChain(match || null);
    },

    findById(id) {
      const items = getCollection();
      const match = items.find(item => item._id.toString() === id.toString());
      return new QueryChain(match || null);
    },

    async create(fields) {
      const collection = getCollection();
      const doc = { ...fields, _id: new Date().getTime().toString() + Math.random().toString(36).substring(2, 5) };

      if (modelName === 'User' && doc.password) {
        doc.password = bcrypt.hashSync(doc.password, 10);
      }

      collection.push(doc);
      return doc;
    },

    async findOneAndUpdate(query, update, options = {}) {
      const chain = this.findOne(query);
      await chain; // execute lookup
      let item = chain.data;

      if (!item && options.upsert) {
        // Create new
        const newFields = { ...query };
        if (update.$set) Object.assign(newFields, update.$set);
        else Object.assign(newFields, update);
        
        item = await this.create(newFields);
        return item;
      }

      if (item) {
        const collection = getCollection();
        const idx = collection.findIndex(x => x._id.toString() === item._id.toString());
        
        if (idx !== -1) {
          // Perform basic mock updates
          const fieldsToUpdate = update.$set || update;
          Object.assign(collection[idx], fieldsToUpdate);
          item = collection[idx];
        }
      }

      return item;
    },

    async findByIdAndUpdate(id, update, options = {}) {
      const collection = getCollection();
      const idx = collection.findIndex(x => x._id.toString() === id.toString());
      
      let item = null;
      if (idx !== -1) {
        const fieldsToUpdate = update.$push 
          ? { [Object.keys(update.$push)[0]]: [...(collection[idx][Object.keys(update.$push)[0]] || []), ...Object.values(update.$push)] }
          : (update.$set || update);
        
        if (update.$push) {
          const pushKey = Object.keys(update.$push)[0];
          const pushVal = update.$push[pushKey];
          collection[idx][pushKey] = collection[idx][pushKey] || [];
          if (Array.isArray(pushVal)) collection[idx][pushKey].push(...pushVal);
          else collection[idx][pushKey].push(pushVal);
        } else if (update.$pull) {
          const pullKey = Object.keys(update.$pull)[0];
          const pullVal = update.$pull[pullKey];
          collection[idx][pullKey] = (collection[idx][pullKey] || []).filter(x => x.toString() !== pullVal.toString());
        } else {
          Object.assign(collection[idx], fieldsToUpdate);
        }

        item = collection[idx];
      }
      return item;
    },

    async findByIdAndDelete(id) {
      const collection = getCollection();
      const idx = collection.findIndex(x => x._id.toString() === id.toString());
      if (idx !== -1) {
        collection.splice(idx, 1);
      }
      return { message: "Deleted" };
    },

    async deleteMany(query = {}) {
      const collection = getCollection();
      if (Object.keys(query).length === 0) {
        collection.length = 0;
      } else {
        // filter out
        global.inMemoryDb[modelName] = collection.filter(item => {
          return !Object.keys(query).every(key => item[key] === query[key]);
        });
      }
      return { deletedCount: 0 };
    },

    async countDocuments(query = {}) {
      const chain = this.find(query);
      await chain;
      return chain.data.length;
    }
  };
};
