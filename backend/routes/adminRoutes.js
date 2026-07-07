const express = require('express');
const router = express.Router();
const {
  getUsers,
  toggleUserStatus,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  getAnalytics
} = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

// Apply admin guard to all routes
router.use(protect, restrictTo('admin'));

router.get('/users', getUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/properties/pending', getPendingProperties);
router.post('/properties/:id/approve', approveProperty);
router.post('/properties/:id/reject', rejectProperty);
router.get('/analytics', getAnalytics);

module.exports = router;
