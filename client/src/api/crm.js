/**
 * @file crm.js
 * @description Dedicated Axios API helpers for the private Export CRM portal (buyers, shipments, export documents, and CRM settings).
 */
import api from './axios.js';

// CRM Dashboard Metrics
export const getCrmStats = async () => {
  const res = await api.get('/crm/stats');
  return res.data;
};

// Buyers
export const getBuyers = async (params = {}) => {
  const res = await api.get('/crm/buyers', { params });
  return res.data;
};

export const getBuyerById = async (id) => {
  const res = await api.get(`/crm/buyers/${id}`);
  return res.data;
};

export const createBuyer = async (data) => {
  const res = await api.post('/crm/buyers', data);
  return res.data;
};

export const updateBuyer = async (id, data) => {
  const res = await api.put(`/crm/buyers/${id}`, data);
  return res.data;
};

export const deleteBuyer = async (id) => {
  const res = await api.delete(`/crm/buyers/${id}`);
  return res.data;
};

// Shipments
export const getShipments = async (params = {}) => {
  const res = await api.get('/crm/shipments', { params });
  return res.data;
};

export const getShipmentById = async (id) => {
  const res = await api.get(`/crm/shipments/${id}`);
  return res.data;
};

export const createShipment = async (data) => {
  const res = await api.post('/crm/shipments', data);
  return res.data;
};

export const updateShipment = async (id, data) => {
  const res = await api.put(`/crm/shipments/${id}`, data);
  return res.data;
};

export const deleteShipment = async (id) => {
  const res = await api.delete(`/crm/shipments/${id}`);
  return res.data;
};

// Export Documents
export const getExportDocuments = async (params = {}) => {
  const res = await api.get('/crm/documents', { params });
  return res.data;
};

export const uploadExportDocument = async (formData, onProgress) => {
  const res = await api.post('/crm/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
  return res.data;
};

export const deleteExportDocument = async (id) => {
  const res = await api.delete(`/crm/documents/${id}`);
  return res.data;
};

export const syncDocumentToDrive = async (id) => {
  const res = await api.post(`/crm/documents/${id}/sync`);
  return res.data;
};

// Google Drive Settings & Test
export const getDriveStatus = async () => {
  const res = await api.get('/crm/drive/status');
  return res.data;
};

export const saveDriveSettings = async (settings) => {
  const res = await api.post('/crm/drive/settings', settings);
  return res.data;
};
