const Student = require('../models/Student');

// Register New Student
const registerStudent = async (req, res) => {
  try {
    const {
      fullName, fatherName, mobileNumber, email,
      dateOfBirth, gender, address, course, batch,
    } = req.body;

    if (!fullName || !fatherName || !mobileNumber || !course || !batch) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const student = await Student.create({
      fullName, fatherName, mobileNumber, email,
      dateOfBirth, gender, address, course, batch,
    });

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      student,
    });
  } catch (error) {
    console.error('Student registration error:', error.message);

    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: error.message });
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
      'fullName', 'fatherName', 'mobileNumber', 'email',
      'dateOfBirth', 'gender', 'address', 'course', 'batch',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update',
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

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate student information',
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
  getAllStudents,
  searchStudents,
  updateStudent,
  deleteStudent,
};
