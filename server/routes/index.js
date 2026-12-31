const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const studentRoutes = require('./studentRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const feeRoutes = require('./feeRoutes');
const courseRoutes = require('./courseRoutes');
const batchRoutes = require('./batchRoutes');

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/fees', feeRoutes);
router.use('/courses', courseRoutes);
router.use('/batches', batchRoutes);

module.exports = router;
