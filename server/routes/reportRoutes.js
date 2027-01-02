const express = require('express');

const {
  getMonthlyFeeCollection,
  getPendingFees,
  getCourseWiseStudents,
  getAdmissions,
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/monthly-fee-collection', getMonthlyFeeCollection);
router.get('/pending-fees', getPendingFees);
router.get('/course-wise-students', getCourseWiseStudents);
router.get('/admissions', getAdmissions);

module.exports = router;
