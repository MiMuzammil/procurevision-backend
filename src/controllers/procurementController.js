const ProcurementRequest = require('../models/ProcurementRequest');
const Vendor = require('../models/Vendor');

// @desc    Get all procurement requests
// @route   GET /api/procurement
// @access  Private
exports.getRequests = async (req, res, next) => {
  try {
    const { status, priority, category } = req.query;
    const filter = {};

    // Viewers can only see their own requests
    if (req.user.role === 'viewer') filter.requestedBy = req.user._id;

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    const requests = await ProcurementRequest.find(filter)
      .populate('requestedBy', 'name email')
      .populate('assignedVendor', 'name category rating')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single procurement request
// @route   GET /api/procurement/:id
// @access  Private
exports.getRequest = async (req, res, next) => {
  try {
    const request = await ProcurementRequest.findById(req.params.id)
      .populate('requestedBy', 'name email')
      .populate('assignedVendor')
      .populate('biddingVendors.vendor', 'name category rating');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Create procurement request
// @route   POST /api/procurement
// @access  Private
exports.createRequest = async (req, res, next) => {
  try {
    req.body.requestedBy = req.user._id;
    const request = await ProcurementRequest.create(req.body);
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Update procurement request status
// @route   PATCH /api/procurement/:id/status
// @access  Private (admin, procurement_manager)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const request = await ProcurementRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    request.status = status;
    if (notes) request.notes = notes;
    if (status === 'delivered') request.actualDeliveryDate = new Date();

    // Check SLA breach on delay
    if (status === 'delayed' && request.expectedDeliveryDate) {
      request.slaBreached = new Date() > request.expectedDeliveryDate;
    }

    await request.save();
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign vendor to request
// @route   PATCH /api/procurement/:id/assign-vendor
// @access  Private (admin, procurement_manager)
exports.assignVendor = async (req, res, next) => {
  try {
    const { vendorId, finalPrice, expectedDeliveryDate } = req.body;

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });

    const request = await ProcurementRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    request.assignedVendor = vendorId;
    request.finalPrice = finalPrice;
    request.expectedDeliveryDate = expectedDeliveryDate;
    request.status = 'vendor_selected';

    await request.save();

    // Update vendor's total order count
    await Vendor.findByIdAndUpdate(vendorId, { $inc: { totalOrders: 1 } });

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Add vendor bid to a request
// @route   POST /api/procurement/:id/bid
// @access  Private
exports.addBid = async (req, res, next) => {
  try {
    const { vendorId, quotedPrice, deliveryDays } = req.body;

    const request = await ProcurementRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    // Avoid duplicate bids from same vendor
    const alreadyBid = request.biddingVendors.find(
      (b) => b.vendor.toString() === vendorId
    );
    if (alreadyBid) {
      return res.status(400).json({ success: false, message: 'Vendor has already submitted a bid' });
    }

    request.biddingVendors.push({ vendor: vendorId, quotedPrice, deliveryDays });
    await request.save();

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/procurement/stats
// @access  Private (admin, procurement_manager)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [total, pending, dispatched, delivered, delayed, emergency] = await Promise.all([
      ProcurementRequest.countDocuments(),
      ProcurementRequest.countDocuments({ status: 'pending' }),
      ProcurementRequest.countDocuments({ status: 'dispatched' }),
      ProcurementRequest.countDocuments({ status: 'delivered' }),
      ProcurementRequest.countDocuments({ status: 'delayed' }),
      ProcurementRequest.countDocuments({ priority: 'emergency' }),
    ]);

    const onTimeRate = total > 0 ? (((delivered) / (delivered + delayed)) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: { total, pending, dispatched, delivered, delayed, emergency, onTimeRate },
    });
  } catch (error) {
    next(error);
  }
};
