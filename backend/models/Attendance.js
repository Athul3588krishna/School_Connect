const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late'],
    required: true,
    default: 'present',
  },
  remarks: {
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

AttendanceSchema.index({ student: 1, classId: 1, date: 1 }, { unique: true });

const mongooseModel = mongoose.model('Attendance', AttendanceSchema);
let mockModel;

const getModel = () => {
  if (global.useMockDb) {
    if (!mockModel) {
      mockModel = require('../config/mockMongoose')('Attendance');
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
