const { protect } = require('../middleware/authMiddleware');
const express = require('express');

const {
  registerAdmin,
  loginAdmin,
} = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
// Protected route - verify logged-in admin
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Protected route accessed successfully',
    admin: req.admin,
  });
});

module.exports = router;