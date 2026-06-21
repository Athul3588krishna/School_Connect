const mongoose = require('mongoose');

const GradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true,
  },
  examName: {
    type: String,
    required: true,
  },
  marksObtained: {
    type: Number,
    required: true,
    min: 0,
  },
  maxMarks: {
    type: Number,
    required: true,
    default: 100,
  },
  grade: {
    type: String,
    uppercase: true,
    default: '',
  },
  feedback: {
    type: String,
    default: '',
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

const mongooseModel = mongoose.model('Grade', GradeSchema);
let mockModel;

const getModel = () => {
  if (global.useMockDb) {
    if (!mockModel) {
      mockModel = require('../config/mockMongoose')('Grade');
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
