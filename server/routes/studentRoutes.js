const express = require('express');

const {
  registerStudent,
  downloadAdmissionPDF,
  getAllStudents,
  searchStudents,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Search Students
router.get('/search', protect, searchStudents);

// Get All Students
router.get('/', protect, getAllStudents);

// Register Student with optional photo
router.post(
  '/register',
  protect,
  upload.single('profilePhoto'),
  registerStudent
);

// Download Student Admission PDF
router.get('/:id/admission-pdf', protect, downloadAdmissionPDF);

// Update Student
router.put('/:id', protect, upload.single('profilePhoto'), updateStudent);

// Delete Student
router.delete('/:id', protect, deleteStudent);

module.exports = router;
