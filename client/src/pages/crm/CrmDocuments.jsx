/**
 * @file CrmDocuments.jsx
 * @description Export CRM trade document repository supporting local/MongoDB and Google Drive uploads.
 */
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getExportDocuments,
  uploadExportDocument,
  deleteExportDocument,
  syncDocumentToDrive,
  getBuyers,
  getShipments,
} from '../../api/crm.js';
import { downloadCsv } from '../../utils/csvExport.js';

export default function CrmDocuments() {
  const [searchParams] = useSearchParams();
  const [documents, setDocuments] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [activeType, setActiveType] = useState('All');
  const [selectedBuyerFilter, setSelectedBuyerFilter] = useState('');
  const [selectedShipmentFilter, setSelectedShipmentFilter] = useState('');
  const [search, setSearch] = useState('');

  // Upload Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDocType, setUploadDocType] = useState('Commercial Invoice');
  const [uploadBuyerId, setUploadBuyerId] = useState('');
  const [uploadShipmentId, setUploadShipmentId] = useState('');
  const [uploadNotes, setUploadNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const fileInputRef = useRef(null);

  // File Preview Modal
  const [previewDoc, setPreviewDoc] = useState(null);

  // Syncing state tracker
  const [syncingId, setSyncingId] = useState(null);

  const docCategoryFilters = [
    { key: 'All', label: 'All Documents', icon: '📁' },
    { key: 'Commercial Invoice', label: 'Commercial Invoice', icon: '🧾' },
    { key: 'Shipping Bill', label: 'Shipping Bill', icon: '📄' },
    { key: 'Bill of Lading (BL)', label: 'Bill of Lading (BL)', icon: '🚢' },
    { key: 'Packing List', label: 'Packing List', icon: '📦' },
    { key: 'Certificate of Origin (COO)', label: 'Cert of Origin', icon: '📜' },
    { key: 'Container & Loading Photos', label: 'Container Photos', icon: '📸' },
    { key: 'Phytosanitary / Inspection Certificate', label: 'Inspection / Phyto', icon: '🛡️' },
  ];

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const res = await getExportDocuments({
        documentType: activeType === 'All' ? undefined : activeType,
        buyerId: selectedBuyerFilter || undefined,
        shipmentId: selectedShipmentFilter || undefined,
        search: search || undefined,
      });
      setDocuments(res.documents || []);
      if (res.documentTypes) setDocumentTypes(res.documentTypes);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  };

  const loadFilterData = async () => {
    try {
      const [buyerRes, shipRes] = await Promise.all([getBuyers(), getShipments()]);
      setBuyers(buyerRes.buyers || []);
      setShipments(shipRes.shipments || []);
    } catch (_) {}
  };

  useEffect(() => {
    loadFilterData();
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [activeType, selectedBuyerFilter, selectedShipmentFilter]);

  // Handle URL actions
  useEffect(() => {
    if (searchParams.get('action') === 'upload') {
      const bId = searchParams.get('buyerId') || '';
      const sId = searchParams.get('shipmentId') || '';
      if (bId) setUploadBuyerId(bId);
      if (sId) setUploadShipmentId(sId);
      setUploadModalOpen(true);
    }
  }, [searchParams]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!uploadTitle) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        setUploadTitle(cleanName);
      }
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(file);
        setUploadDocType('Container & Loading Photos');
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!uploadTitle) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        setUploadTitle(cleanName);
      }
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFilePreview(reader.result);
        reader.readAsDataURL(file);
        setUploadDocType('Container & Loading Photos');
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a file or photo to upload');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', uploadTitle);
      formData.append('documentType', uploadDocType);
      if (uploadBuyerId) formData.append('buyerId', uploadBuyerId);
      if (uploadShipmentId) formData.append('shipmentId', uploadShipmentId);
      if (uploadNotes) formData.append('notes', uploadNotes);

      const res = await uploadExportDocument(formData, (progress) => {
        setUploadProgress(progress);
      });

      setUploadSuccessMsg(res.message || 'Uploaded successfully!');
      setTimeout(() => {
        setUploadModalOpen(false);
        setSelectedFile(null);
        setFilePreview(null);
        setUploadTitle('');
        setUploadNotes('');
        setUploadProgress(0);
        setUploadSuccessMsg('');
        loadDocuments();
      }, 1000);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc) => {
    if (!window.confirm(`Delete document "${doc.title}"? This will remove it from vault and Google Drive.`)) return;
    try {
      await deleteExportDocument(doc._id);
      loadDocuments();
    } catch (err) {
      alert(err.message || 'Failed to delete document');
    }
  };

  const handleManualSync = async (doc) => {
    try {
      setSyncingId(doc._id);
      const res = await syncDocumentToDrive(doc._id);
      alert(res.message || 'Synced to Google Drive successfully!');
      loadDocuments();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Sync failed. Please verify Drive credentials.');
    } finally {
      setSyncingId(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span>📁 Export Document Vault & Photos</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {documents.length} Files
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Commercial Invoices, Shipping Bills, Bills of Lading, and Container Photos synced with your Gmail Google Drive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {documents.length > 0 && (
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'nmc-crm-documents',
                  [
                    { label: 'Title', key: 'title' },
                    { label: 'Type', key: 'documentType' },
                    { label: 'Buyer', value: (d) => d.buyer?.companyName || '' },
                    { label: 'Shipment', value: (d) => d.shipment?.shipmentNumber || '' },
                    { label: 'Drive Link', key: 'googleDriveViewLink' },
                    { label: 'Notes', key: 'notes' },
                  ],
                  documents
                )
              }
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              title="Download Document index as CSV"
            >
              ⬇ Export CSV
            </button>
          )}
          <button
            onClick={() => {
              setSelectedFile(null);
              setFilePreview(null);
              setUploadTitle('');
              setUploadNotes('');
              setUploadModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload Document / Photos
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {docCategoryFilters.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveType(cat.key)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeType === cat.key
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadDocuments()}
            placeholder="Search document title, original filename, or notes..."
            className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={loadDocuments}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            Filter
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Buyer Filter */}
          <select
            value={selectedBuyerFilter}
            onChange={(e) => setSelectedBuyerFilter(e.target.value)}
            className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 max-w-[160px] truncate"
          >
            <option value="">All Buyers</option>
            {buyers.map((b) => (
              <option key={b._id} value={b._id}>
                {b.companyName}
              </option>
            ))}
          </select>

          {/* Consignment Filter */}
          <select
            value={selectedShipmentFilter}
            onChange={(e) => setSelectedShipmentFilter(e.target.value)}
            className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 max-w-[180px] truncate"
          >
            <option value="">All Consignments</option>
            {shipments.map((s) => (
              <option key={s._id} value={s._id}>
                {s.shipmentNumber} ({s.commodity})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Documents Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading document vault...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
          <p className="text-3xl mb-2">📁</p>
          <h2 className="text-base font-bold text-white">No Documents in Vault</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Upload commercial invoices, customs shipping bills, bills of lading, and container loading photos.
          </p>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
          >
            + Upload Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => {
            const isPhoto = doc.mimeType?.startsWith('image/') || doc.documentType.includes('Photo');
            return (
              <div
                key={doc._id}
                className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group hover:shadow-xl hover:shadow-black/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-lg flex-shrink-0">
                      {isPhoto ? '📸' : doc.documentType.includes('Invoice') ? '🧾' : doc.documentType.includes('Bill') ? '📄' : '📁'}
                    </div>

                    {/* Drive Sync Status Badge */}
                    {doc.isDriveSynced ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex-shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Gmail Drive Synced
                      </span>
                    ) : (
                      <button
                        onClick={() => handleManualSync(doc)}
                        disabled={syncingId === doc._id}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition-colors flex-shrink-0"
                        title="Click to sync now to Google Drive"
                      >
                        {syncingId === doc._id ? 'Syncing...' : '⚠️ Sync to Drive'}
                      </button>
                    )}
                  </div>

                  <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                    {doc.title}
                  </h2>
                  <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">
                    {doc.documentType}
                  </p>

                  <div className="space-y-1 text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800/80">
                    {doc.buyer && (
                      <p className="flex items-center gap-2 truncate">
                        <span className="text-slate-500">Buyer:</span>
                        <span className="text-slate-200 font-medium truncate">{doc.buyer.companyName}</span>
                      </p>
                    )}
                    {doc.shipment && (
                      <p className="flex items-center gap-2 truncate">
                        <span className="text-slate-500">Consignment:</span>
                        <span className="font-mono text-teal-300 font-semibold">{doc.shipment.shipmentNumber}</span>
                      </p>
                    )}
                    <p className="flex items-center justify-between text-slate-500 pt-1">
                      <span>{formatFileSize(doc.fileSize)}</span>
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {doc.googleDriveViewLink && (
                      <a
                        href={doc.googleDriveViewLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        title="Open directly in your Gmail Google Drive"
                      >
                        <span>Drive</span>
                        <span className="text-[9px]">↗</span>
                      </a>
                    )}
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors"
                    >
                      Preview
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {doc.localUrl && (
                      <a
                        href={doc.localUrl}
                        download={doc.originalName}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Download file"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(doc)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Document"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* UPLOAD DOCUMENT MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full my-8 shadow-2xl relative">
            <button
              onClick={() => !uploading && setUploadModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-white mb-1">Upload Export Document / Photos</h2>
            <p className="text-xs text-slate-400 mb-6">
              Saved permanently in your CRM vault and automatically synced to your Gmail Google Drive folder.
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              {/* Drag and Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${
                  selectedFile
                    ? 'border-emerald-500/60 bg-emerald-950/20'
                    : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.doc,.docx,.xls,.xlsx,.zip"
                  className="hidden"
                />

                {filePreview ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="max-h-36 rounded-xl object-contain mb-2 shadow-lg"
                    />
                    <p className="text-xs font-semibold text-emerald-400">{selectedFile?.name}</p>
                    <p className="text-[10px] text-slate-500">{formatFileSize(selectedFile?.size)}</p>
                  </div>
                ) : selectedFile ? (
                  <div className="flex flex-col items-center">
                    <span className="text-3xl mb-1">📄</span>
                    <p className="text-xs font-semibold text-white">{selectedFile.name}</p>
                    <p className="text-[10px] text-slate-400">{formatFileSize(selectedFile.size)}</p>
                    <span className="mt-2 text-[10px] font-bold text-emerald-400">Click to change file</span>
                  </div>
                ) : (
                  <div>
                    <span className="text-3xl mb-2 block">☁️</span>
                    <p className="text-xs font-bold text-white">
                      Drag & Drop Document or Photo here, or <span className="text-emerald-400 underline">Browse</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Supports PDF, JPG, PNG, WEBP, DOCX, Excel (Max 35 MB)
                    </p>
                  </div>
                )}
              </div>

              {/* Document Metadata Form */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Document Type *
                  </label>
                  <select
                    required
                    value={uploadDocType}
                    onChange={(e) => setUploadDocType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Commercial Invoice">Commercial Invoice (Buyer Invoice)</option>
                    <option value="Shipping Bill">Shipping Bill (Customs Declaration)</option>
                    <option value="Bill of Lading (BL)">Bill of Lading (BL / Sea Waybill)</option>
                    <option value="Packing List">Packing List</option>
                    <option value="Certificate of Origin (COO)">Certificate of Origin (COO)</option>
                    <option value="Container & Loading Photos">Container & Loading Photos</option>
                    <option value="Phytosanitary / Inspection Certificate">Phytosanitary / Inspection Certificate</option>
                    <option value="Insurance Certificate">Insurance Certificate</option>
                    <option value="Customs & Port Gate In Slip">Customs & Port Gate In Slip</option>
                    <option value="Bank / Swift Remittance Copy">Bank / Swift Remittance Copy</option>
                    <option value="Buyer Purchase Order (PO)">Buyer Purchase Order (PO)</option>
                    <option value="Other Export Document">Other Export Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Commercial Invoice #INV-102 (Basmati 50MT)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Link with Buyer
                    </label>
                    <select
                      value={uploadBuyerId}
                      onChange={(e) => setUploadBuyerId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">-- General / No Buyer --</option>
                      {buyers.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.companyName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Link with Consignment
                    </label>
                    <select
                      value={uploadShipmentId}
                      onChange={(e) => setUploadShipmentId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">-- No Consignment --</option>
                      {shipments.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.shipmentNumber} ({s.commodity})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Notes / Description
                  </label>
                  <input
                    type="text"
                    value={uploadNotes}
                    onChange={(e) => setUploadNotes(e.target.value)}
                    placeholder="Container seal photos, original signed scan, etc."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Upload Progress Bar */}
              {uploading && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Uploading & Syncing with Google Drive...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadSuccessMsg && (
                <p className="text-xs font-bold text-emerald-400 text-center py-1">
                  ✓ {uploadSuccessMsg}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                >
                  {uploading ? 'Processing Upload...' : 'Upload & Sync to Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMBEDDED FILE PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="min-w-0 pr-4">
                <h2 className="text-base font-bold text-white truncate">{previewDoc.title}</h2>
                <p className="text-xs text-slate-400">
                  {previewDoc.documentType} • {formatFileSize(previewDoc.fileSize)}
                </p>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                {previewDoc.googleDriveViewLink && (
                  <a
                    href={previewDoc.googleDriveViewLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 text-xs font-bold flex items-center gap-1"
                  >
                    <span>Open in Google Drive</span>
                    <span>↗</span>
                  </a>
                )}
                {previewDoc.localUrl && (
                  <a
                    href={previewDoc.localUrl}
                    download={previewDoc.originalName}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    Download
                  </a>
                )}
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Viewer Canvas */}
            <div className="flex-1 overflow-auto py-4 flex items-center justify-center bg-slate-950/60 rounded-2xl my-4">
              {previewDoc.mimeType?.startsWith('image/') || previewDoc.documentType.includes('Photo') ? (
                <img
                  src={previewDoc.localUrl || previewDoc.googleDriveViewLink}
                  alt={previewDoc.title}
                  className="max-h-[65vh] max-w-full rounded-xl object-contain shadow-2xl"
                />
              ) : previewDoc.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewDoc.localUrl}
                  title={previewDoc.title}
                  className="w-full h-[65vh] rounded-xl border border-slate-800"
                />
              ) : (
                <div className="text-center p-8">
                  <span className="text-4xl mb-2 block">📄</span>
                  <p className="text-sm font-semibold text-white">Preview not supported for this file type</p>
                  <p className="text-xs text-slate-400 mt-1">Please download or open in Google Drive.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
