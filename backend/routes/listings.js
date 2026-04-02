const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const Listing = require('../models/Listing');
const auth = require('../middleware/auth');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/listings — with filters
router.get('/', async (req, res) => {
  try {
    const { city, type, gender, minRent, maxRent, amenities, page = 1, limit = 10 } = req.query;
    const query = { status: 'active' };

    if (city) query['location.city'] = new RegExp(city, 'i');
    if (type) query.type = type;
    if (gender && gender !== 'any') query['preferences.gender'] = { $in: [gender, 'any'] };
    if (minRent || maxRent) {
      query.rent = {};
      if (minRent) query.rent.$gte = Number(minRent);
      if (maxRent) query.rent.$lte = Number(maxRent);
    }
    if (amenities) query.amenities = { $all: amenities.split(',') };

    const skip = (Number(page) - 1) * Number(limit);
    const [listings, total] = await Promise.all([
      Listing.find(query).populate('postedBy', 'name avatar gender').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Listing.countDocuments(query)
    ]);

    res.json({ listings, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// GET /api/listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('postedBy', 'name avatar gender phone bio');
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch listing' });
  }
});

// POST /api/listings — create
router.post('/', auth, upload.array('images', 5), [
  body('title').notEmpty().trim(),
  body('description').notEmpty(),
  body('type').isIn(['private_room', 'shared_room', 'full_flat', 'studio']),
  body('rent').isNumeric(),
  body('location.area').notEmpty(),
  body('location.city').notEmpty(),
  body('availableFrom').isISO8601()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const data = { ...req.body, postedBy: req.user._id };
    if (req.files?.length) data.images = req.files.map(f => `/uploads/${f.filename}`);
    if (typeof data.location === 'string') data.location = JSON.parse(data.location);
    if (typeof data.preferences === 'string') data.preferences = JSON.parse(data.preferences);
    if (typeof data.amenities === 'string') data.amenities = JSON.parse(data.amenities);

    const listing = await Listing.create(data);
    await listing.populate('postedBy', 'name avatar gender');
    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// PATCH /api/listings/:id
router.patch('/:id', auth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorized' });

    Object.assign(listing, req.body);
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// DELETE /api/listings/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Not authorized' });

    await listing.deleteOne();
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

module.exports = router;
