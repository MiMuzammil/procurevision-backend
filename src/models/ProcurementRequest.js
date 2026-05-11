const mongoose = require('mongoose');

const timelineEventSchema = new mongoose.Schema({
  status: String,
  message: String,
  timestamp: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const procurementRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
    },
    description: String,
    category: {
      type: String,
      enum: ['Network & Security', 'Cloud & Licensing', 'Hardware & Storage', 'Software', 'Other'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'emergency'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'vendor_selected', 'dispatched', 'delivered', 'delayed', 'cancelled'],
      default: 'draft',
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedVendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      default: null,
    },
    biddingVendors: [
      {
        vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
        quotedPrice: Number,
        deliveryDays: Number,
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    estimatedBudget: Number,
    finalPrice: Number,
    quantity: { type: Number, default: 1 },
    expectedDeliveryDate: Date,
    actualDeliveryDate: Date,
    deliveryAddress: String,
    timeline: [timelineEventSchema],
    slaBreached: { type: Boolean, default: false },
    notes: String,
  },
  { timestamps: true }
);

// Auto-add to timeline on status change
procurementRequestSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.timeline.push({
      status: this.status,
      message: `Status changed to ${this.status}`,
      timestamp: new Date(),
    });
  }
  next();
});

module.exports = mongoose.model('ProcurementRequest', procurementRequestSchema);
