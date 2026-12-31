const express = require('express');

const {
  createFee,
  getAllFees,
  getStudentFee,
  recordPayment,
  downloadReceipt,
} = require('../controllers/feeController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createFee);
router.get('/', getAllFees);
router.get('/receipt/:receiptNumber', downloadReceipt);
router.get('/student/:studentId', getStudentFee);
router.post('/student/:studentId/payment', recordPayment);

module.exports = router;

