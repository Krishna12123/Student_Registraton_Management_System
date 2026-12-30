const express = require('express');

const {
  registerStudent,
  getAllStudents,
  searchStudents,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Search Students
router.get('/search', protect, searchStudents);

// Get All Students
router.get('/', protect, getAllStudents);

// Register Student
router.post('/register', protect, registerStudent);

// Update Student
router.put('/:id', protect, updateStudent);

// Delete Student
router.delete('/:id', protect, deleteStudent);

module.exports = router;
