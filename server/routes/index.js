const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const studentRoutes = require('./studentRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const feeRoutes = require('./feeRoutes');
const courseRoutes = require('./courseRoutes');
const batchRoutes = require('./batchRoutes');
const reportRoutes = require('./reportRoutes');

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/fees', feeRoutes);
router.use('/courses', courseRoutes);
router.use('/batches', batchRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
