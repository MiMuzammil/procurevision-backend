require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const ProcurementRequest = require('../models/ProcurementRequest');

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Vendor.deleteMany();
  await ProcurementRequest.deleteMany();
  console.log('🗑️  Cleared existing data');

  // Seed Users
  const users = await User.create([
    { name: 'Admin User', email: 'admin@procurevision.com', password: 'password123', role: 'admin', organization: 'ProcureVision HQ' },
    { name: 'Alice Manager', email: 'alice@procurevision.com', password: 'password123', role: 'procurement_manager', organization: 'TechCorp Ltd' },
    { name: 'Bob Viewer', email: 'bob@procurevision.com', password: 'password123', role: 'viewer', organization: 'TechCorp Ltd' },
  ]);
  console.log('👤 Users seeded');

  // Seed Vendors
  const vendors = await Vendor.create([
    { name: 'SecureNet Technologies', category: 'Network & Security', contactEmail: 'sales@securenet.com', slaPerformance: 96, avgDeliveryDays: 2, rating: 4.8, totalOrders: 120, isPreferred: true, status: 'active' },
    { name: 'CloudEdge Solutions', category: 'Cloud & Licensing', contactEmail: 'sales@cloudedge.com', slaPerformance: 92, avgDeliveryDays: 1, rating: 4.6, totalOrders: 85, isPreferred: true, status: 'active' },
    { name: 'InfraCore Systems', category: 'Hardware & Storage', contactEmail: 'info@infracore.com', slaPerformance: 89, avgDeliveryDays: 3, rating: 4.5, totalOrders: 200, isPreferred: false, status: 'active' },
  ]);
  console.log('🏢 Vendors seeded');

  // Seed Procurement Requests
  await ProcurementRequest.create([
    {
      title: 'Firewall Procurement',
      description: 'Enterprise-grade firewall for HQ network',
      category: 'Network & Security',
      priority: 'high',
      status: 'dispatched',
      requestedBy: users[1]._id,
      assignedVendor: vendors[0]._id,
      estimatedBudget: 15000,
      finalPrice: 14200,
      quantity: 2,
      expectedDeliveryDate: new Date(Date.now() + 86400000),
      deliveryAddress: '100 Tech Park, Hyderabad',
    },
    {
      title: 'Laptop Bulk Order',
      description: '50 laptops for new hires',
      category: 'Hardware & Storage',
      priority: 'medium',
      status: 'pending',
      requestedBy: users[1]._id,
      estimatedBudget: 75000,
      quantity: 50,
      biddingVendors: [
        { vendor: vendors[2]._id, quotedPrice: 72000, deliveryDays: 4 },
      ],
    },
    {
      title: 'Storage Appliance Delivery',
      description: 'NAS storage upgrade for data center',
      category: 'Hardware & Storage',
      priority: 'emergency',
      status: 'delayed',
      requestedBy: users[0]._id,
      assignedVendor: vendors[2]._id,
      estimatedBudget: 30000,
      finalPrice: 28500,
      quantity: 1,
      slaBreached: true,
    },
  ]);
  console.log('📦 Procurement requests seeded');

  console.log('\n✅ Seeding complete!');
  console.log('----------------------------');
  console.log('Admin:    admin@procurevision.com / password123');
  console.log('Manager:  alice@procurevision.com / password123');
  console.log('Viewer:   bob@procurevision.com   / password123');
  console.log('----------------------------\n');

  mongoose.disconnect();
};

seedData().catch((err) => {
  console.error(err);
  process.exit(1);
});
