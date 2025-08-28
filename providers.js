const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get all service providers
// @route   GET /api/providers
// @access  Public
router.get('/', (req, res) => {
  res.json({ message: 'Providers route - to be implemented' });
});

// List all providers (admin only)
router.get('/', authorize('admin'), async (req, res) => {
  try {
    const providers = await User.find({ role: 'provider' });
    res.json({ providers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Deactivate provider (admin only)
router.put('/:id/deactivate', authorize('admin'), async (req, res) => {
  try {
    const provider = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reactivate provider (admin only)
router.put('/:id/activate', authorize('admin'), async (req, res) => {
  try {
    const provider = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve provider (admin only)
router.put('/:id/approve', authorize('admin'), async (req, res) => {
  try {
    const provider = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reject provider (admin only)
router.put('/:id/reject', authorize('admin'), async (req, res) => {
  try {
    const provider = await User.findByIdAndUpdate(req.params.id, { isApproved: false }, { new: true });
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    res.json(provider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 