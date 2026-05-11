const Vendor = require('../models/Vendor');

// @desc    Get all vendors (with filters)
// @route   GET /api/vendors
// @access  Private
exports.getVendors = async (req, res, next) => {
  try {
    const { category, status, isPreferred, sort } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (isPreferred !== undefined) filter.isPreferred = isPreferred === 'true';

    const sortMap = {
      rating: '-rating',
      sla: '-slaPerformance',
      delivery: 'avgDeliveryDays',
    };
    const sortField = sortMap[sort] || '-createdAt';

    const vendors = await Vendor.find(filter).sort(sortField);
    res.status(200).json({ success: true, count: vendors.length, data: vendors });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vendor
// @route   GET /api/vendors/:id
// @access  Private
exports.getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
};

// @desc    Create vendor
// @route   POST /api/vendors
// @access  Private (admin, procurement_manager)
exports.createVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.create(req.body);
    res.status(201).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vendor
// @route   PUT /api/vendors/:id
// @access  Private (admin, procurement_manager)
exports.updateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.status(200).json({ success: true, data: vendor });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vendor
// @route   DELETE /api/vendors/:id
// @access  Private (admin only)
exports.deleteVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.status(200).json({ success: true, message: 'Vendor deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    AI-style vendor recommendation based on category + performance
// @route   GET /api/vendors/recommend?category=&minSla=&maxDeliveryDays=
// @access  Private
exports.recommendVendors = async (req, res, next) => {
  try {
    const { category, minSla = 85, maxDeliveryDays = 5 } = req.query;

    const filter = {
      status: 'active',
      slaPerformance: { $gte: Number(minSla) },
      avgDeliveryDays: { $lte: Number(maxDeliveryDays) },
    };
    if (category) filter.category = category;

    const vendors = await Vendor.find(filter).sort('-rating -slaPerformance').limit(5);
    res.status(200).json({ success: true, count: vendors.length, data: vendors });
  } catch (error) {
    next(error);
  }
};
