const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  schedule: {
    type: String,
    required: true,
  },
  room: {
    type: String,
    default: 'Online/TBD',
  },
  syllabus: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const mongooseModel = mongoose.model('Class', ClassSchema);
let mockModel;

const getModel = () => {
  if (global.useMockDb) {
    if (!mockModel) {
      mockModel = require('../config/mockMongoose')('Class');
    }
    return mockModel;
  }
  return mongooseModel;
};

module.exports = new Proxy({}, {
  get(target, prop) {
    const activeModel = getModel();
    const value = activeModel[prop];
    if (typeof value === 'function') {
      return value.bind(activeModel);
    }
    return value;
  },
  set(target, prop, val) {
    const activeModel = getModel();
    activeModel[prop] = val;
    return true;
  }
});
