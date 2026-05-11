const express = require('express');
const router = express.Router();
const {
  getVendors,
  getVendor,
  createVendor,
  updateVendor,
  deleteVendor,
  recommendVendors,
} = require('../controllers/vendorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect); // All vendor routes require auth

router.get('/recommend', recommendVendors);
router.get('/', getVendors);
router.get('/:id', getVendor);
router.post('/', authorize('admin', 'procurement_manager'), createVendor);
router.put('/:id', authorize('admin', 'procurement_manager'), updateVendor);
router.delete('/:id', authorize('admin'), deleteVendor);

module.exports = router;
