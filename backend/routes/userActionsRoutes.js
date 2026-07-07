const express = require('express');
const router = express.Router();
const {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  sendInquiry,
  getSellerInquiries,
  getNotifications,
  markNotificationRead
} = require('../controllers/userActionsController');
const { protect, restrictTo } = require('../middleware/auth');

// Wishlist (Protected to buyers)
router.post('/wishlist/:propertyId', protect, restrictTo('buyer'), addToWishlist);
router.delete('/wishlist/:propertyId', protect, restrictTo('buyer'), removeFromWishlist);
router.get('/wishlist', protect, restrictTo('buyer'), getWishlist);

// Inquiries (Post inquiry is public or buyer, get inquiries is seller only)
router.post('/inquiries', protect, sendInquiry);
router.get('/inquiries/seller', protect, restrictTo('seller'), getSellerInquiries);

// Notifications (Protected to any logged in user)
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;
