const express = require('express');
const router = express.Router();
const {
  getProperties,
  getPropertyDetails,
  createProperty,
  updateProperty,
  deleteProperty,
  getRecommendations,
  getSimilarProperties
} = require('../controllers/propertyController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getProperties);
router.get('/recommendations', protect, restrictTo('buyer'), getRecommendations);
router.get('/:id', getPropertyDetails);
router.get('/:id/similar', getSimilarProperties);

// Protected routes (Seller / Admin)
router.post('/', protect, restrictTo('seller'), upload.array('images', 10), createProperty);
router.put('/:id', protect, restrictTo('seller', 'admin'), upload.array('images', 10), updateProperty);
router.delete('/:id', protect, restrictTo('seller', 'admin'), deleteProperty);

module.exports = router;
