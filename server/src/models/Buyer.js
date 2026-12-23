/**
 * @file Buyer.js
 * @description Mongoose schema for Export CRM international buyer accounts.
 */
import mongoose from 'mongoose';

const buyerSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Buyer company name is required'],
      trim: true,
    },
    contactPerson: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    whatsapp: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    destinationPort: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    taxId: {
      type: String, // VAT, GST, Tax registration or Import License No.
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active Buyer', 'Prospect / Lead', 'Inactive'],
      default: 'Active Buyer',
    },
    notes: {
      type: String,
      default: '',
    },
    totalShipmentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

buyerSchema.index({ companyName: 'text', contactPerson: 'text', country: 'text', email: 'text' });

export default mongoose.model('Buyer', buyerSchema);
