const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const studentRoutes = require('./studentRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const feeRoutes = require('./feeRoutes');

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/fees', feeRoutes);

module.exports = router;
