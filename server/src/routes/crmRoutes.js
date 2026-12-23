/**
 * @file crmRoutes.js
 * @description Express routes for protected /api/crm endpoints.
 */
import express from 'express';
import { protect } from '../middleware/auth.js';
import { crmUpload } from '../middleware/crmUpload.js';
import {
  getCrmStats,
  getBuyers,
  getBuyerById,
  createBuyer,
  updateBuyer,
  deleteBuyer,
  getShipments,
  getShipmentById,
  createShipment,
  updateShipment,
  deleteShipment,
  uploadExportDocument,
  getExportDocuments,
  deleteExportDocument,
  syncDocumentToDrive,
  getDriveStatus,
  saveDriveSettings,
} from '../controllers/crmController.js';

const router = express.Router();

// All CRM endpoints require authentication
router.use(protect);

// Dashboard Metrics
router.get('/stats', getCrmStats);

// Buyers
router.get('/buyers', getBuyers);
router.post('/buyers', createBuyer);
router.get('/buyers/:id', getBuyerById);
router.put('/buyers/:id', updateBuyer);
router.delete('/buyers/:id', deleteBuyer);

// Shipments
router.get('/shipments', getShipments);
router.post('/shipments', createShipment);
router.get('/shipments/:id', getShipmentById);
router.put('/shipments/:id', updateShipment);
router.delete('/shipments/:id', deleteShipment);

// Documents & Photos
router.get('/documents', getExportDocuments);
router.post('/documents', crmUpload.single('file'), uploadExportDocument);
router.delete('/documents/:id', deleteExportDocument);
router.post('/documents/:id/sync', syncDocumentToDrive);

// Google Drive Settings & Test
router.get('/drive/status', getDriveStatus);
router.post('/drive/settings', saveDriveSettings);

export default router;
