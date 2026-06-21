const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'faculty', 'student', 'parent'],
    required: true,
  },
  studentId: {
    type: String,
  },
  gradeLevel: {
    type: String,
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  facultyId: {
    type: String,
  },
  department: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const mongooseModel = mongoose.model('User', UserSchema);
let mockModel;

const getModel = () => {
  if (global.useMockDb) {
    if (!mockModel) {
      mockModel = require('../config/mockMongoose')('User');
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
