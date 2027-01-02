const mongoose = require('mongoose');
const Counter = require('./Counter');

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      unique: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    fatherName: {
      type: String,
      required: true,
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      default: '',
    },
    address: {
      type: String,
      trim: true,
    },

    guardianFullName: {
      type: String,
      trim: true,
      default: '',
    },
    guardianRelationship: {
      type: String,
      enum: ['Father', 'Mother', 'Legal Guardian', 'Other', ''],
      default: '',
    },
    guardianPhone: {
      type: String,
      trim: true,
      default: '',
    },
    guardianEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },
    guardianOccupation: {
      type: String,
      trim: true,
      default: '',
    },

    course: {
      type: String,
      required: true,
      trim: true,
    },
    batch: {
      type: String,
      required: true,
      trim: true,
    },
    courseRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    batchRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      default: null,
    },

    admissionDate: {
      type: Date,
      default: Date.now,
    },
    previousInstitute: {
      type: String,
      trim: true,
      default: '',
    },
    profilePhoto: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Generate unique Student ID
studentSchema.pre('validate', async function () {
  if (!this.isNew || this.studentId) return;

  const counter = await Counter.findOneAndUpdate(
    { _id: 'studentId' },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  this.studentId = `ECS${String(counter.sequence).padStart(5, '0')}`;
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
