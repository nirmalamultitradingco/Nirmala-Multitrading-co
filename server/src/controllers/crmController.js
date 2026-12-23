/**
 * @file crmController.js
 * @description Export CRM controller: manages buyers, shipments, documents, and CRM settings.
 */
import Buyer from '../models/Buyer.js';
import Shipment from '../models/Shipment.js';
import ExportDocument, { DOCUMENT_TYPES } from '../models/ExportDocument.js';
import Media from '../models/Media.js';
import CrmSetting from '../models/CrmSetting.js';
import { generateFilename } from '../middleware/upload.js';
import { uploadFileToGoogleDrive, testDriveConnection, getDriveClient } from '../utils/googleDrive.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// -------------------------------------------------------------
// CRM STATS / DASHBOARD
// -------------------------------------------------------------
export const getCrmStats = async (req, res) => {
  try {
    const [
      totalBuyers,
      totalShipments,
      totalDocuments,
      activeShipments,
      recentShipments,
      recentDocuments,
      driveStatus,
    ] = await Promise.all([
      Buyer.countDocuments(),
      Shipment.countDocuments(),
      ExportDocument.countDocuments(),
      Shipment.find({
        status: { $in: ['Confirmed Order', 'In Production & Packing', 'Customs Clearance', 'On Board / Shipped'] },
      }),
      Shipment.find()
        .populate('buyer', 'companyName country')
        .sort({ createdAt: -1 })
        .limit(5),
      ExportDocument.find()
        .populate('buyer', 'companyName')
        .populate('shipment', 'shipmentNumber commodity')
        .sort({ createdAt: -1 })
        .limit(6),
      testDriveConnection().catch(() => ({ connected: false, message: 'Drive connection test failed' })),
    ]);

    const activeShipmentsCount = activeShipments.length;
    const totalActiveValue = activeShipments.reduce((sum, s) => sum + (Number(s.invoiceValue) || 0), 0);
    const driveSyncedCount = await ExportDocument.countDocuments({ isDriveSynced: true });

    res.json({
      success: true,
      stats: {
        totalBuyers,
        totalShipments,
        totalDocuments,
        driveSyncedCount,
        activeShipmentsCount,
        totalActiveValue,
      },
      driveStatus,
      recentShipments,
      recentDocuments,
      documentTypes: DOCUMENT_TYPES,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------------------------------------------------------------
// BUYERS CONTROLLERS
// -------------------------------------------------------------
export const getBuyers = async (req, res) => {
  try {
    const { search, status, country } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (country) {
      filter.country = new RegExp(country, 'i');
    }
    if (search) {
      filter.$or = [
        { companyName: new RegExp(search, 'i') },
        { contactPerson: new RegExp(search, 'i') },
        { country: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
        { destinationPort: new RegExp(search, 'i') },
      ];
    }

    const buyers = await Buyer.find(filter).sort({ createdAt: -1 });

    // Attach shipment counts dynamically
    const buyerIds = buyers.map((b) => b._id);
    const shipmentCounts = await Shipment.aggregate([
      { $match: { buyer: { $in: buyerIds } } },
      { $group: { _id: '$buyer', count: { $sum: 1 } } },
    ]);
    const countMap = {};
    shipmentCounts.forEach((s) => {
      countMap[s._id.toString()] = s.count;
    });

    const enrichedBuyers = buyers.map((b) => {
      const obj = b.toObject();
      obj.totalShipmentsCount = countMap[b._id.toString()] || 0;
      return obj;
    });

    res.json({ success: true, count: enrichedBuyers.length, buyers: enrichedBuyers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBuyerById = async (req, res) => {
  try {
    const buyer = await Buyer.findById(req.params.id);
    if (!buyer) {
      return res.status(404).json({ success: false, message: 'Buyer not found' });
    }

    const shipments = await Shipment.find({ buyer: buyer._id }).sort({ createdAt: -1 });
    const documents = await ExportDocument.find({ buyer: buyer._id })
      .populate('shipment', 'shipmentNumber commodity')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      buyer,
      shipments,
      documents,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBuyer = async (req, res) => {
  try {
    const { companyName, contactPerson, email, phone, whatsapp, country, city, destinationPort, address, taxId, status, notes } = req.body;
    if (!companyName || !country) {
      return res.status(400).json({ success: false, message: 'Company name and Country are required.' });
    }

    const buyer = await Buyer.create({
      companyName,
      contactPerson,
      email,
      phone,
      whatsapp,
      country,
      city,
      destinationPort,
      address,
      taxId,
      status: status || 'Active Buyer',
      notes,
    });

    res.status(201).json({ success: true, buyer });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateBuyer = async (req, res) => {
  try {
    const buyer = await Buyer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!buyer) {
      return res.status(404).json({ success: false, message: 'Buyer not found' });
    }
    res.json({ success: true, buyer });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteBuyer = async (req, res) => {
  try {
    const buyer = await Buyer.findById(req.params.id);
    if (!buyer) {
      return res.status(404).json({ success: false, message: 'Buyer not found' });
    }

    // Check if buyer has linked shipments
    const linkedShipments = await Shipment.countDocuments({ buyer: buyer._id });
    if (linkedShipments > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete buyer. There are ${linkedShipments} active/past shipment(s) linked to this buyer.`,
      });
    }

    await Buyer.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Buyer deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------------------------------------------------------------
// SHIPMENTS CONTROLLERS
// -------------------------------------------------------------
export const getShipments = async (req, res) => {
  try {
    const { search, status, buyerId } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (buyerId) {
      filter.buyer = buyerId;
    }
    if (search) {
      filter.$or = [
        { shipmentNumber: new RegExp(search, 'i') },
        { commodity: new RegExp(search, 'i') },
        { portOfDischarge: new RegExp(search, 'i') },
        { portOfLoading: new RegExp(search, 'i') },
        { containerNumbers: new RegExp(search, 'i') },
        { billOfLadingNumber: new RegExp(search, 'i') },
        { shippingBillNumber: new RegExp(search, 'i') },
      ];
    }

    const shipments = await Shipment.find(filter)
      .populate('buyer', 'companyName country contactPerson phone email')
      .sort({ createdAt: -1 });

    // Attach documents count per shipment
    const shipmentIds = shipments.map((s) => s._id);
    const docCounts = await ExportDocument.aggregate([
      { $match: { shipment: { $in: shipmentIds } } },
      { $group: { _id: '$shipment', count: { $sum: 1 } } },
    ]);
    const docMap = {};
    docCounts.forEach((d) => {
      docMap[d._id.toString()] = d.count;
    });

    const enriched = shipments.map((s) => {
      const obj = s.toObject();
      obj.documentsCount = docMap[s._id.toString()] || 0;
      return obj;
    });

    res.json({ success: true, count: enriched.length, shipments: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getShipmentById = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id).populate('buyer');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    const documents = await ExportDocument.find({ shipment: shipment._id }).sort({ createdAt: -1 });

    res.json({ success: true, shipment, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createShipment = async (req, res) => {
  try {
    let {
      shipmentNumber,
      buyer,
      commodity,
      quantity,
      packagingDetails,
      invoiceValue,
      currency,
      paymentTerms,
      portOfLoading,
      portOfDischarge,
      containerNumbers,
      shippingLine,
      vesselName,
      billOfLadingNumber,
      shippingBillNumber,
      status,
      dispatchDate,
      estimatedArrivalDate,
      notes,
    } = req.body;

    if (!buyer || !commodity) {
      return res.status(400).json({ success: false, message: 'Buyer and Commodity are required.' });
    }

    // Auto-generate consignment number if not provided
    if (!shipmentNumber) {
      const count = await Shipment.countDocuments();
      const year = new Date().getFullYear();
      shipmentNumber = `EXP-${year}-${String(count + 1).padStart(3, '0')}`;
    }

    const shipment = await Shipment.create({
      shipmentNumber: shipmentNumber.trim().toUpperCase(),
      buyer,
      commodity,
      quantity,
      packagingDetails,
      invoiceValue: Number(invoiceValue) || 0,
      currency: currency || 'USD',
      paymentTerms,
      portOfLoading: portOfLoading || 'Mundra Port, India',
      portOfDischarge,
      containerNumbers: Array.isArray(containerNumbers)
        ? containerNumbers
        : containerNumbers ? containerNumbers.split(',').map((c) => c.trim()).filter(Boolean) : [],
      shippingLine,
      vesselName,
      billOfLadingNumber,
      shippingBillNumber,
      status: status || 'Confirmed Order',
      dispatchDate: dispatchDate ? new Date(dispatchDate) : null,
      estimatedArrivalDate: estimatedArrivalDate ? new Date(estimatedArrivalDate) : null,
      notes,
    });

    const populated = await Shipment.findById(shipment._id).populate('buyer', 'companyName country');
    res.status(201).json({ success: true, shipment: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateShipment = async (req, res) => {
  try {
    const data = { ...req.body };
    if (typeof data.containerNumbers === 'string') {
      data.containerNumbers = data.containerNumbers.split(',').map((c) => c.trim()).filter(Boolean);
    }

    const shipment = await Shipment.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    }).populate('buyer', 'companyName country');

    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    res.json({ success: true, shipment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    await Shipment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Shipment deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------------------------------------------------------------
// EXPORT DOCUMENTS & GOOGLE DRIVE INTEGRATION
// -------------------------------------------------------------
export const uploadExportDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No document file uploaded.' });
    }

    const { title, documentType, buyerId, shipmentId, notes } = req.body;
    if (!title || !documentType) {
      return res.status(400).json({ success: false, message: 'Document Title and Type are required.' });
    }

    const originalName = req.file.originalname;
    const filename = generateFilename(originalName);
    const mimeType = req.file.mimetype || 'application/octet-stream';
    const fileSize = req.file.size;

    // 1. Permanent fallback storage: Save to MongoDB Atlas Media collection
    try {
      await Media.create({
        filename,
        originalName,
        contentType: mimeType,
        data: req.file.buffer,
        size: fileSize,
      });

      // Mirror to local disk folder if available
      const localDir = path.join(__dirname, '../../uploads');
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.writeFileSync(path.join(localDir, filename), req.file.buffer);
    } catch (saveErr) {
      console.warn('Local/DB storage note:', saveErr.message);
    }

    const localUrl = `/api/uploads/${filename}`;

    // 2. Fetch context for organized Google Drive folder naming
    let subfolderName = 'NMC_Exports';
    let buyer = null;
    let shipment = null;

    if (buyerId) {
      buyer = await Buyer.findById(buyerId);
      if (buyer) subfolderName = buyer.companyName.replace(/[^a-zA-Z0-9_\-\s]/g, '');
    }
    if (shipmentId) {
      shipment = await Shipment.findById(shipmentId);
    }

    // 3. Upload to Google Drive
    let googleDriveFileId = '';
    let googleDriveViewLink = '';
    let googleDriveDownloadLink = '';
    let isDriveSynced = false;
    let syncError = '';

    try {
      const driveResult = await uploadFileToGoogleDrive({
        buffer: req.file.buffer,
        filename: `${documentType} - ${originalName}`,
        mimeType,
        subfolderName,
      });

      googleDriveFileId = driveResult.fileId;
      googleDriveViewLink = driveResult.webViewLink;
      googleDriveDownloadLink = driveResult.webContentLink;
      isDriveSynced = true;
    } catch (driveErr) {
      console.warn('Google Drive auto-upload notice:', driveErr.message);
      syncError = driveErr.message;
      isDriveSynced = false;
    }

    // 4. Save metadata in ExportDocument collection
    const docRecord = await ExportDocument.create({
      title,
      documentType,
      buyer: buyer ? buyer._id : null,
      shipment: shipment ? shipment._id : null,
      fileName: filename,
      originalName,
      fileSize,
      mimeType,
      localUrl,
      googleDriveFileId,
      googleDriveViewLink,
      googleDriveDownloadLink,
      isDriveSynced,
      syncError,
      notes: notes || '',
      uploadedBy: req.user ? req.user.name || req.user.email : 'Admin',
    });

    const populated = await ExportDocument.findById(docRecord._id)
      .populate('buyer', 'companyName country')
      .populate('shipment', 'shipmentNumber commodity');

    res.status(201).json({
      success: true,
      document: populated,
      isDriveSynced,
      message: isDriveSynced
        ? 'Document uploaded and synced directly to Google Drive!'
        : 'Document saved in CRM vault. (Google Drive sync pending configuration)',
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getExportDocuments = async (req, res) => {
  try {
    const { documentType, buyerId, shipmentId, search } = req.query;
    const filter = {};

    if (documentType && documentType !== 'All') {
      filter.documentType = documentType;
    }
    if (buyerId) {
      filter.buyer = buyerId;
    }
    if (shipmentId) {
      filter.shipment = shipmentId;
    }
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { originalName: new RegExp(search, 'i') },
        { notes: new RegExp(search, 'i') },
      ];
    }

    const documents = await ExportDocument.find(filter)
      .populate('buyer', 'companyName country')
      .populate('shipment', 'shipmentNumber commodity')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      documents,
      documentTypes: DOCUMENT_TYPES,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteExportDocument = async (req, res) => {
  try {
    const doc = await ExportDocument.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Try deleting from Google Drive if synced
    if (doc.googleDriveFileId) {
      try {
        const { drive } = await getDriveClient();
        await drive.files.delete({ fileId: doc.googleDriveFileId });
      } catch (err) {
        console.warn('Drive deletion notice:', err.message);
      }
    }

    // Delete from Media collection
    try {
      await Media.findOneAndDelete({ filename: doc.fileName });
    } catch (_) {}

    await ExportDocument.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Document deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Retry syncing an existing document to Google Drive
export const syncDocumentToDrive = async (req, res) => {
  try {
    const doc = await ExportDocument.findById(req.params.id)
      .populate('buyer', 'companyName')
      .populate('shipment', 'shipmentNumber');

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Retrieve file buffer from MongoDB Media or local disk
    let fileBuffer = null;
    const media = await Media.findOne({ filename: doc.fileName });
    if (media && media.data) {
      fileBuffer = media.data;
    } else {
      const localPath = path.join(__dirname, '../../uploads', doc.fileName);
      if (fs.existsSync(localPath)) {
        fileBuffer = fs.readFileSync(localPath);
      }
    }

    if (!fileBuffer) {
      return res.status(404).json({ success: false, message: 'Original file content could not be located in database.' });
    }

    const subfolderName = doc.buyer ? doc.buyer.companyName : 'NMC_Exports';
    const driveResult = await uploadFileToGoogleDrive({
      buffer: fileBuffer,
      filename: `${doc.documentType} - ${doc.originalName}`,
      mimeType: doc.mimeType,
      subfolderName,
    });

    doc.googleDriveFileId = driveResult.fileId;
    doc.googleDriveViewLink = driveResult.webViewLink;
    doc.googleDriveDownloadLink = driveResult.webContentLink;
    doc.isDriveSynced = true;
    doc.syncError = '';
    await doc.save();

    res.json({
      success: true,
      message: 'Document successfully synced to Google Drive!',
      document: doc,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// -------------------------------------------------------------
// DRIVE SETTINGS & CONNECTION TEST
// -------------------------------------------------------------
export const getDriveStatus = async (req, res) => {
  try {
    const result = await testDriveConnection();
    const setting = await CrmSetting.findOne({ key: 'google_drive' });
    res.json({
      success: true,
      status: result,
      hasDbConfig: Boolean(setting && setting.value && setting.value.clientEmail),
      configPreview: setting?.value
        ? {
            clientEmail: setting.value.clientEmail,
            folderId: setting.value.folderId,
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const saveDriveSettings = async (req, res) => {
  try {
    const { clientEmail, privateKey, folderId } = req.body;
    if (!clientEmail || !privateKey || !folderId) {
      return res.status(400).json({
        success: false,
        message: 'Client Email, Private Key, and Folder ID are all required.',
      });
    }

    await CrmSetting.findOneAndUpdate(
      { key: 'google_drive' },
      {
        key: 'google_drive',
        value: {
          clientEmail: clientEmail.trim(),
          privateKey: privateKey.trim(),
          folderId: folderId.trim(),
        },
      },
      { upsert: true, new: true }
    );

    const test = await testDriveConnection();
    res.json({
      success: true,
      message: 'Google Drive settings saved successfully!',
      testResult: test,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
