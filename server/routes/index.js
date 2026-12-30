const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const studentRoutes = require('./studentRoutes');
const dashboardRoutes = require('./dashboardRoutes');

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/dashboard', dashboardRoutes);

module.exports = router;
