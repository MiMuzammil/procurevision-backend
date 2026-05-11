const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vendor name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['Network & Security', 'Cloud & Licensing', 'Hardware & Storage', 'Software', 'Other'],
    },
    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    contactPhone: String,
    address: String,
    slaPerformance: {
      type: Number,  // Percentage 0-100
      default: 0,
    },
    avgDeliveryDays: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },
    isPreferred: {
      type: Boolean,
      default: false,
    },
    tags: [String],
  },
  { timestamps: true }
);

// Virtual: formatted rating
vendorSchema.virtual('formattedRating').get(function () {
  return `${this.rating.toFixed(1)}/5`;
});

module.exports = mongoose.model('Vendor', vendorSchema);
