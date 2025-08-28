const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Service = require('../models/Service');
console.log("Service model import:", Service);
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Test route to check basic routing
router.get('/test', (req, res) => {
  res.json({ message: "Test route works!" });
});

// @desc    Create a new service (Provider only)
// @route   POST /api/services
// @access  Private/Provider
router.post(
  '/',
  protect,
  authorize('provider', 'admin'),
  [
    body('name').notEmpty().withMessage('Service name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('Coordinates are required'),
    body('location.address.city').notEmpty().withMessage('City is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    try {
      const service = await Service.create({
        ...req.body,
        provider: req.user._id
      });
      res.status(201).json({ success: true, service });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// @desc    List all services (with search, category, location filters)
// @route   GET /api/services
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, lat, lng, maxDistance } = req.query;
    let query = { isActive: true };
    let services;

    if (search) {
      services = await Service.searchServices(search);
      return res.json({ success: true, services });
    }
    if (category) {
      services = await Service.getByCategory(category);
      return res.json({ success: true, services });
    }
    if (lat && lng) {
      services = await Service.getNearby([parseFloat(lng), parseFloat(lat)], parseInt(maxDistance) || 10000);
      return res.json({ success: true, services });
    }
    services = await Service.find(query).populate('provider', 'name email phone');
    res.json({ success: true, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Get service by ID
// @route   GET /api/services/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', 'name email phone');
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.json({ success: true, service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Update a service (Provider/Admin)
// @route   PUT /api/services/:id
// @access  Private/Provider/Admin
router.put(
  '/:id',
  protect,
  authorize('provider', 'admin'),
  async (req, res) => {
    try {
      let service = await Service.findById(req.params.id);
      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      // Only provider who created or admin can update
      if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      res.json({ success: true, service });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// @desc    Delete (deactivate) a service (Provider/Admin)
// @route   DELETE /api/services/:id
// @access  Private/Provider/Admin
router.delete(
  '/:id',
  protect,
  authorize('provider', 'admin'),
  async (req, res) => {
    try {
      let service = await Service.findById(req.params.id);
      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      // Only provider who created or admin can delete
      if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      service.isActive = false;
      await service.save();
      res.json({ success: true, message: 'Service deactivated' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// @desc    Get services by category
// @route   GET /api/services/category/:category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const services = await Service.getByCategory(req.params.category);
    res.json({ success: true, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Get nearby services
// @route   GET /api/services/nearby?lat=..&lng=..&maxDistance=..
// @access  Public
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, maxDistance } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Latitude and longitude are required' });
    }
    const services = await Service.getNearby([parseFloat(lng), parseFloat(lat)], parseInt(maxDistance) || 10000);
    res.json({ success: true, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// List all services (admin only)
router.get('/admin', protect, authorize('admin'), async (req, res) => {
  res.json({ message: "Admin route works!" });
});

// Deactivate service (admin only)
router.put('/:id/deactivate', protect, authorize('admin'), async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reactivate service (admin only)
router.put('/:id/activate', protect, authorize('admin'), async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 