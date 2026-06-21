const mongoose = require('mongoose');
const { seedMockDb } = require('./mockSeed');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/school_connect', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 2000, // Timeout fast if mongo is not running
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.useMockDb = false;
  } catch (error) {
    console.warn(`\n⚠️  Database Connection Error: ${error.message}`);
    console.warn('⚠️  MONGODB PORT NOT RESPONDING. ACTIVATING MOCK DATABASE LAYER FOR OFFLINE DEMO MODE.\n');
    global.useMockDb = true;
    seedMockDb();
  }
};

module.exports = connectDB;
