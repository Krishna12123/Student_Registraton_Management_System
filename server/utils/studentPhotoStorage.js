const { getGridFSBucket } = require('../config/db');
const { ObjectId } = require('mongoose').mongo;

const saveStudentPhoto = (file) => {
  return new Promise((resolve, reject) => {
    try {
      if (!file || !file.buffer) {
        return resolve(null);
      }

      const bucket = getGridFSBucket();
      const fileId = new ObjectId();

      const uploadStream = bucket.openUploadStream(
        file.originalname,
        {
          id: fileId,
          contentType: file.mimetype,
          metadata: {
            purpose: 'student-profile-photo',
          },
        }
      );

      uploadStream.on('error', reject);
      uploadStream.on('finish', async () => {
        try {
          const filesCollection = require('mongoose').connection.db.collection('studentPhotos.files');
          let savedFile = null;

          for (let attempt = 1; attempt <= 10; attempt++) {
            savedFile = await filesCollection.findOne({ _id: fileId });

            if (savedFile) break;

            await new Promise(resolve => setTimeout(resolve, 200));
          }

          console.log('GRIDFS UPLOAD VERIFY: Database:', require('mongoose').connection.db.databaseName);
          console.log('GRIDFS UPLOAD VERIFY: Bucket:', 'studentPhotos');
          console.log('GRIDFS UPLOAD VERIFY: File record found:', Boolean(savedFile));

          if (!savedFile) {
            return reject(new Error('GridFS file record not found after upload'));
          }

          resolve(fileId.toString());
        } catch (error) {
          reject(error);
        }
      });

      uploadStream.end(file.buffer);
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { saveStudentPhoto };
