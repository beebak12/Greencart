const express = require('express');
const router = express.Router();
const Farmer = require('../models/Farmer.model');
const User = require('../models/user.models');
const FarmerSignup = require('../models/FarmerSignup.model');
const { protect } = require('../middleware/auth');

// List farmers
router.get('/', async (req, res) => {
  try {
    const farmers = await Farmer.find().select('-__v');
    res.json({ success: true, farmers });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get current farmer profile
router.get('/me', protect, async (req, res) => {
  try {
    const farmer = await Farmer.findOne({ user: req.user.id });
    res.json({ success: true, farmer });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update farmer details
router.put('/me', protect, async (req, res) => {
  try {
    // Allow updating name/fullName, email, phone, address
    const allowed = ['fullName', 'name', 'email', 'phone', 'address'];
    const payload = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) payload[f] = req.body[f]; });
    // Map name -> fullName for storage consistency
    if (payload.name && !payload.fullName) {
      payload.fullName = payload.name;
      delete payload.name;
    }

    // Load current farmer and user to compare old email
    const currentFarmer = await Farmer.findOne({ user: req.user.id });
    if (!currentFarmer) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }

    // Handle email change: normalize, check uniqueness, and propagate to User and FarmerSignup
    if (payload.email) {
      const newEmail = String(payload.email).trim().toLowerCase();
      payload.email = newEmail;

      // Uniqueness: ensure no other User has this email
      const existingUser = await User.findOne({ email: newEmail });
      if (existingUser && String(existingUser._id) !== String(req.user.id)) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }

      // Update User email (and username to keep in sync if you used email as username)
      await User.findByIdAndUpdate(
        req.user.id,
        { email: newEmail, username: newEmail },
        { new: true }
      );

      // Update FarmerSignup mirror document (match by old email)
      const oldEmail = currentFarmer.email || newEmail; // fallback
      await FarmerSignup.findOneAndUpdate(
        { email: oldEmail },
        { email: newEmail }
      );
    }

    const farmer = await Farmer.findOneAndUpdate(
      { user: req.user.id },
      payload,
      { new: true }
    );

    res.json({ success: true, farmer, message: 'Farmer profile updated' });
  } catch (e) {
    console.error('Farmer update error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update farmer profile image
router.put('/me/profile-image', protect, async (req, res) => {
  try {
    const { profileImage } = req.body;
    
    if (!profileImage) {
      return res.status(400).json({ 
        success: false, 
        message: 'Profile image is required' 
      });
    }

    const farmer = await Farmer.findOneAndUpdate(
      { user: req.user.id },
      { profileImage },
      { new: true }
    );

    if (!farmer) {
      return res.status(404).json({ 
        success: false, 
        message: 'Farmer not found' 
      });
    }

    res.json({ 
      success: true, 
      farmer,
      profileImageUrl: profileImage,
      message: 'Profile image updated successfully' 
    });
  } catch (error) {
    console.error('Update profile image error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;
