const mongoose = require('mongoose');

let gridFSBucket = null;

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    gridFSBucket = new mongoose.mongo.GridFSBucket(
      mongoose.connection.db,
      { bucketName: 'studentPhotos' }
    );

    console.log('MongoDB Atlas connected');
    console.log('Student photo storage initialized');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const getGridFSBucket = () => {
  if (!gridFSBucket) {
    throw new Error('Photo storage is not initialized');
  }

  return gridFSBucket;
};

module.exports = connectDB;
module.exports.getGridFSBucket = getGridFSBucket;
