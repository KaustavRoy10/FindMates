const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 1000 },
  type: {
    type: String,
    enum: ['private_room', 'shared_room', 'full_flat', 'studio'],
    required: true
  },
  rent: { type: Number, required: true },
  deposit: { type: Number },
  location: {
    area: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String }
  },
  preferences: {
    gender: { type: String, enum: ['male', 'female', 'any'], default: 'any' },
    vegetarian: { type: Boolean, default: false },
    nonSmoking: { type: Boolean, default: false },
    noPets: { type: Boolean, default: false }
  },
  amenities: [{
    type: String,
    enum: ['wifi', 'ac', 'furnished', 'semi_furnished', 'parking', 'gym', 'laundry', 'cooking']
  }],
  availableFrom: { type: Date, required: true },
  leaseDuration: { type: String, enum: ['monthly', '3_months', '6_months', '1_year', 'flexible'] },
  images: [{ type: String }],
  flatmates: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'filled', 'paused'], default: 'active' },
  views: { type: Number, default: 0 },
  saves: { type: Number, default: 0 }
}, { timestamps: true });

listingSchema.index({ 'location.city': 1, rent: 1, 'preferences.gender': 1 });

module.exports = mongoose.model('Listing', listingSchema);
