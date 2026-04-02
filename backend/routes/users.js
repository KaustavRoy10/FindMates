const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/users/me
router.get('/me', auth, async (req, res) => {
  res.json(req.user.toPublic());
});

// PATCH /api/users/me
router.patch('/me', auth, async (req, res) => {
  const allowed = ['name', 'phone', 'city', 'bio', 'avatar'];
  allowed.forEach(field => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  res.json(req.user.toPublic());
});

// POST /api/users/save/:listingId
router.post('/save/:listingId', auth, async (req, res) => {
  const { listingId } = req.params;
  const user = req.user;
  const idx = user.savedListings.indexOf(listingId);
  if (idx > -1) {
    user.savedListings.splice(idx, 1);
    await Listing.findByIdAndUpdate(listingId, { $inc: { saves: -1 } });
  } else {
    user.savedListings.push(listingId);
    await Listing.findByIdAndUpdate(listingId, { $inc: { saves: 1 } });
  }
  await user.save();
  res.json({ saved: idx === -1, savedListings: user.savedListings });
});

// GET /api/users/saved
router.get('/saved', auth, async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'savedListings',
    populate: { path: 'postedBy', select: 'name avatar' }
  });
  res.json(user.savedListings);
});

module.exports = router;
