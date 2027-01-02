const Student = require('../models/Student');
const Course = require('../models/Course');
const Batch = require('../models/Batch');
const { saveStudentPhoto } = require('../utils/studentPhotoStorage');
const { generateAdmissionPDF } = require('../utils/admissionPdf');
const { getGridFSBucket } = require('../config/db');
const mongoose = require('mongoose');
const { simulateWhatsAppPDFDelivery } = require('../utils/whatsappMock');

// Register New Student
const registerStudent = async (req, res) => {
  let uploadedPhotoId = null;

  try {
    const {
      fullName,
      fatherName,
      mobileNumber,
      email,
      dateOfBirth,
      gender,
      bloodGroup,
      address,
      guardianFullName,
      guardianRelationship,
      guardianPhone,
      guardianEmail,
      guardianOccupation,
      courseId,
      batchId,
      admissionDate,
      previousInstitute,
    } = req.body;

    if (!fullName || !fatherName || !mobileNumber || !courseId || !batchId) {
      return res.status(400).json({
        success: false,
        message: 'Name, father name, mobile, course and batch are required',
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit student mobile number',
      });
    }

    if (guardianPhone && !/^[6-9]\d{9}$/.test(guardianPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit guardian mobile number',
      });
    }

    const selectedCourse = await Course.findById(courseId);

    if (!selectedCourse || selectedCourse.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'Selected course is not available',
      });
    }

    const selectedBatch = await Batch.findById(batchId);

    if (
      !selectedBatch ||
      selectedBatch.status !== 'Active' ||
      selectedBatch.course.toString() !== selectedCourse._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Selected batch is not available for this course',
      });
    }

    // Save photo in MongoDB Atlas GridFS if uploaded
    if (req.file) {
      uploadedPhotoId = await saveStudentPhoto(req.file);
    }

    const student = await Student.create({
      fullName: fullName.trim(),
      fatherName: fatherName.trim(),
      mobileNumber: mobileNumber.trim(),
      email,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || undefined,
      bloodGroup: bloodGroup || '',
      address,
      guardianFullName,
      guardianRelationship: guardianRelationship || '',
      guardianPhone,
      guardianEmail,
      guardianOccupation,
      course: selectedCourse.courseName,
      batch: selectedBatch.batchName,
      courseRef: selectedCourse._id,
      batchRef: selectedBatch._id,
      admissionDate: admissionDate || Date.now(),
      previousInstitute,
      profilePhoto: uploadedPhotoId || '',
    });

    // WhatsApp PDF mock testing (does not send a real message)
    try {
      const admissionPdfBuffer = await generateAdmissionPDF(student);
      await simulateWhatsAppPDFDelivery(student, admissionPdfBuffer);
    } catch (mockError) {
      console.error('WhatsApp PDF mock failed:', mockError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      student,
      admissionPdfUrl: `/api/students/${student._id}/admission-pdf`,
    });
  } catch (error) {
    console.error('Student registration error:', error.message);

    // Remove uploaded photo if student registration failed
    if (uploadedPhotoId) {
      try {
        await getGridFSBucket().delete(
          new mongoose.mongo.ObjectId(uploadedPhotoId)
        );
      } catch (deleteError) {
        console.error('Photo cleanup error:', deleteError.message);
      }
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate student information',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Student registration failed',
    });
  }
};

// Download Admission PDF
const downloadAdmissionPDF = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const pdfBuffer = await generateAdmissionPDF(student);

    const safeStudentId = (student.studentId || 'student').replace(
      /[^a-zA-Z0-9_-]/g,
      ''
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeStudentId}_Admission.pdf"`
    );
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error('Admission PDF error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to generate admission PDF',
    });
  }
};

// Get All Students
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error('Get students error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch students',
    });
  }
};

// Search Students
const searchStudents = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a search keyword',
      });
    }

    const keyword = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const students = await Student.find({
      $or: [
        { studentId: { $regex: keyword, $options: 'i' } },
        { fullName: { $regex: keyword, $options: 'i' } },
        { fatherName: { $regex: keyword, $options: 'i' } },
        { mobileNumber: { $regex: keyword, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error('Search students error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Student search failed',
    });
  }
};

// Update Student
const updateStudent = async (req, res) => {
  try {
    const allowedFields = [
      'fullName',
      'fatherName',
      'mobileNumber',
      'email',
      'dateOfBirth',
      'gender',
      'bloodGroup',
      'address',
      'guardianFullName',
      'guardianRelationship',
      'guardianPhone',
      'guardianEmail',
      'guardianOccupation',
      'previousInstitute',
      'admissionDate',
    ];

    const updates = {};

    console.log('PHOTO UPDATE CHECK: req.file exists:', Boolean(req.file));
    console.log('PHOTO UPDATE CHECK: file details:', req.file ? {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    } : null);

    if (req.file) {
      const uploadedPhotoId = await saveStudentPhoto(req.file);
      console.log('PHOTO UPDATE CHECK: GridFS uploaded ID:', uploadedPhotoId);

      if (uploadedPhotoId) {
        updates.profilePhoto = uploadedPhotoId;
      }
    }

    for (const field of allowedFields) {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update',
      });
    }

    if (updates.mobileNumber && !/^[6-9]\d{9}$/.test(updates.mobileNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit student mobile number',
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      student,
    });
  } catch (error) {
    console.error('Update student error:', error.message);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Student update failed',
    });
  }
};

// Delete Student
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Delete associated photo from GridFS
    if (student.profilePhoto) {
      try {
        await getGridFSBucket().delete(
          new mongoose.mongo.ObjectId(student.profilePhoto)
        );
      } catch (photoError) {
        console.error('Photo deletion error:', photoError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      studentId: student.studentId,
    });
  } catch (error) {
    console.error('Delete student error:', error.message);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Student deletion failed',
    });
  }
};

module.exports = {
  registerStudent,
  downloadAdmissionPDF,
  getAllStudents,
  searchStudents,
  updateStudent,
  deleteStudent,
};
