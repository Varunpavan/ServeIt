const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Create a new booking (User only)
// @route   POST /api/bookings
// @access  Private/User
router.post(
  '/',
  protect,
  authorize('user'),
  [
    body('service').notEmpty().withMessage('Service is required'),
    body('scheduledDate').notEmpty().withMessage('Scheduled date is required'),
    body('scheduledTime').notEmpty().withMessage('Scheduled time is required'),
    body('duration').isNumeric().withMessage('Duration must be a number'),
    body('location.address.city').notEmpty().withMessage('City is required'),
    body('price').isNumeric().withMessage('Price must be a number')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    try {
      const service = await Service.findById(req.body.service);
      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      const booking = await Booking.create({
        ...req.body,
        user: req.user._id,
        provider: service.provider
      });
      res.status(201).json({ success: true, booking });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
  }
);

// @desc    Get bookings for logged-in user/provider
// @route   GET /api/bookings
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status } = req.query;
    let bookings;
    if (req.user.role === 'user') {
      bookings = await Booking.getUserBookings(req.user._id, status);
    } else if (req.user.role === 'provider') {
      bookings = await Booking.getProviderBookings(req.user._id, status);
    } else if (req.user.role === 'admin') {
      const query = status ? { status } : {};
      bookings = await Booking.find(query).populate('user provider service');
    }
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('user provider service');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    // Only user, provider, or admin can view
    if (
      booking.user.toString() !== req.user._id.toString() &&
      booking.provider.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Update booking status (provider/admin)
// @route   PUT /api/bookings/:id/status
// @access  Private/Provider/Admin
router.put('/:id/status', protect, authorize('provider', 'admin'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    // Only provider or admin can update
    if (
      booking.provider.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    booking.status = req.body.status;
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Cancel a booking (user/provider/admin)
// @route   PUT /api/bookings/:id/cancel
// @access  Private
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    // Only user, provider, or admin can cancel
    if (
      booking.user.toString() !== req.user._id.toString() &&
      booking.provider.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (!booking.canBeCancelled()) {
      return res.status(400).json({ success: false, message: 'Booking cannot be cancelled at this time' });
    }
    booking.status = 'cancelled';
    booking.cancellationReason = req.body.cancellationReason || '';
    booking.cancelledBy = req.user.role;
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Add a review/rating (user)
// @route   PUT /api/bookings/:id/review
// @access  Private/User
router.put('/:id/review', protect, authorize('user'), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('review').optional().isString().isLength({ max: 500 }).withMessage('Review max 500 chars')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    booking.rating = req.body.rating;
    booking.review = req.body.review;
    booking.reviewDate = new Date();
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @desc    Delete a booking (admin only)
// @route   DELETE /api/bookings/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router; 