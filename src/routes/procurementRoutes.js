const express = require('express');
const router = express.Router();
const {
  getRequests,
  getRequest,
  createRequest,
  updateStatus,
  assignVendor,
  addBid,
  getDashboardStats,
} = require('../controllers/procurementController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/stats', authorize('admin', 'procurement_manager'), getDashboardStats);
router.get('/', getRequests);
router.post('/', createRequest);
router.get('/:id', getRequest);
router.patch('/:id/status', authorize('admin', 'procurement_manager'), updateStatus);
router.patch('/:id/assign-vendor', authorize('admin', 'procurement_manager'), assignVendor);
router.post('/:id/bid', authorize('admin', 'procurement_manager'), addBid);

module.exports = router;