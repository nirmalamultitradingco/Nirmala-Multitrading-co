/**
 * @file Shipment.js
 * @description Mongoose schema for Export CRM ocean/air shipments.
 */
import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    shipmentNumber: {
      type: String,
      required: [true, 'Shipment/Consignment number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Buyer',
      required: [true, 'Buyer is required for shipment'],
    },
    commodity: {
      type: String,
      required: [true, 'Product / Commodity name is required'],
      trim: true,
    },
    quantity: {
      type: String,
      trim: true,
      default: '',
    },
    packagingDetails: {
      type: String,
      trim: true,
      default: '',
    },
    invoiceValue: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP', 'AED', 'INR', 'SAR', 'CAD', 'AUD', 'SGD'],
      default: 'USD',
    },
    paymentTerms: {
      type: String,
      trim: true,
      default: '', // e.g. '30% Advance, 70% against BL copy', '100% LC at sight'
    },
    portOfLoading: {
      type: String,
      trim: true,
      default: 'Mundra Port, India',
    },
    portOfDischarge: {
      type: String,
      trim: true,
      default: '',
    },
    containerNumbers: {
      type: [String],
      default: [],
    },
    shippingLine: {
      type: String,
      trim: true,
      default: '', // e.g. 'Maersk', 'MSC', 'Hapag-Lloyd', 'CMA CGM'
    },
    vesselName: {
      type: String,
      trim: true,
      default: '',
    },
    billOfLadingNumber: {
      type: String,
      trim: true,
      default: '',
    },
    shippingBillNumber: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: [
        'Draft / Quotation',
        'Confirmed Order',
        'In Production & Packing',
        'Customs Clearance',
        'On Board / Shipped',
        'Delivered / Completed',
        'On Hold',
      ],
      default: 'Confirmed Order',
    },
    dispatchDate: {
      type: Date,
      default: null,
    },
    estimatedArrivalDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

shipmentSchema.index({ shipmentNumber: 1, buyer: 1, status: 1 });

export default mongoose.model('Shipment', shipmentSchema);
