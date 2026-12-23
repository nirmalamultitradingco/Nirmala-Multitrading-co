/**
 * @file Segment.js
 * @description Mongoose schema for main product categories (segments) with auto-generated unique slug.
 */
import mongoose from 'mongoose';
import slugify from 'slugify';

// A "segment" is a product category, e.g. Spices, Grains & Pulses, Tea & Coffee.
const segmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    video: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

segmentSchema.pre('validate', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

export default mongoose.model('Segment', segmentSchema);
