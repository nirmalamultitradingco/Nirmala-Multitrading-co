/**
 * @file ExportDocument.js
 * @description Mongoose schema for Export CRM trade documents.
 */
import mongoose from 'mongoose';

export const DOCUMENT_TYPES = [
  'Commercial Invoice',
  'Shipping Bill',
  'Bill of Lading (BL)',
  'Packing List',
  'Certificate of Origin (COO)',
  'Phytosanitary / Inspection Certificate',
  'Insurance Certificate',
  'Container & Loading Photos',
  'Customs & Port Gate In Slip',
  'Bank / Swift Remittance Copy',
  'Buyer Purchase Order (PO)',
  'Other Export Document',
];

const exportDocumentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
    },
    documentType: {
      type: String,
      required: [true, 'Document type is required'],
      enum: DOCUMENT_TYPES,
      default: 'Commercial Invoice',
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Buyer',
      default: null,
    },
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      default: null,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
    localUrl: {
      type: String,
      default: '',
    },
    googleDriveFileId: {
      type: String,
      default: '',
    },
    googleDriveViewLink: {
      type: String,
      default: '',
    },
    googleDriveDownloadLink: {
      type: String,
      default: '',
    },
    isDriveSynced: {
      type: Boolean,
      default: false,
    },
    syncError: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    uploadedBy: {
      type: String,
      default: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

exportDocumentSchema.index({ documentType: 1, buyer: 1, shipment: 1, createdAt: -1 });

export default mongoose.model('ExportDocument', exportDocumentSchema);
