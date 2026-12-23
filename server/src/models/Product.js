/**
 * @file Product.js
 * @description Mongoose schema for export products (specs, HS code, MOQ, packaging, origin, images, gallery, text index).
 */
import mongoose from 'mongoose';
import slugify from 'slugify';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
      index: true,
    },

    segment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Segment',
      required: true,
    },

    subSegment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubSegment',
      default: null,
      index: true,
    },

    partner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner',
    },

    shortDescription: {
      type: String,
      default: '',
    },

    description: {
      type: String,
      default: '',
    },

    image: {
      type: String,
      default: '',
    },

    gallery: [
      {
        type: String,
      },
    ],

    origin: {
      type: String,
      default: '',
    },

    hsCode: {
      type: String,
      default: '',
    },

    /*
     * NEW PRODUCT DETAILS
     */
    boxSize: {
      type: String,
      default: '',
      trim: true,
    },

    packageType: {
      type: String,
      default: '',
      trim: true,
    },

    flavour: {
      type: String,
      default: '',
      trim: true,
    },

    moq: {
      type: String,
      default: '',
      trim: true,
    },

    specifications: [
      {
        key: { type: String, default: '', trim: true },
        value: { type: String, default: '', trim: true },
      },
    ],

    featured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.pre('validate', async function () {
  if (this.isModified('name') || !this.slug) {
    let base = slugify(this.name || '', {
      lower: true,
      strict: true,
      trim: true,
    });

    if (!base) {
      base = `product-${Date.now().toString(36)}`;
    }

    let candidate = base;
    let counter = 1;
    const ProductModel = this.constructor;

    // Ensure uniqueness across products so saving/cloning never throws E11000 duplicate key error
    while (await ProductModel.exists({ slug: candidate, _id: { $ne: this._id } })) {
      candidate = `${base}-${counter}`;
      counter++;
    }

    this.slug = candidate;
  }
});

productSchema.index({
  name: 'text',
  shortDescription: 'text',
  description: 'text',
  origin: 'text',
});

export default mongoose.model('Product', productSchema);