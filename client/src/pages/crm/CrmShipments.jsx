/**
 * @file CrmShipments.jsx
 * @description Export CRM shipment tracking and status management.
 */
import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  getShipments,
  createShipment,
  updateShipment,
  deleteShipment,
  getShipmentById,
  getBuyers,
} from '../../api/crm.js';
import { downloadCsv } from '../../utils/csvExport.js';

export default function CrmShipments() {
  const [searchParams] = useSearchParams();
  const [shipments, setShipments] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Detail Modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const initialForm = {
    shipmentNumber: '',
    buyer: '',
    commodity: '',
    quantity: '',
    packagingDetails: '',
    invoiceValue: '',
    currency: 'USD',
    paymentTerms: '',
    portOfLoading: 'Mundra Port, India',
    portOfDischarge: '',
    containerNumbers: '',
    shippingLine: '',
    vesselName: '',
    billOfLadingNumber: '',
    shippingBillNumber: '',
    status: 'Confirmed Order',
    dispatchDate: '',
    estimatedArrivalDate: '',
    notes: '',
  };
  const [formData, setFormData] = useState(initialForm);

  const loadData = async () => {
    try {
      setLoading(true);
      const [shipRes, buyerRes] = await Promise.all([
        getShipments({ search, status: statusFilter }),
        getBuyers(),
      ]);
      setShipments(shipRes.shipments || []);
      setBuyers(buyerRes.buyers || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openAddModal();
    }
    const idParam = searchParams.get('id');
    if (idParam) {
      openDetailModal(idParam);
    }
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (shipment, e) => {
    e.stopPropagation();
    setIsEditing(true);
    setCurrentId(shipment._id);
    setFormData({
      shipmentNumber: shipment.shipmentNumber || '',
      buyer: shipment.buyer?._id || shipment.buyer || '',
      commodity: shipment.commodity || '',
      quantity: shipment.quantity || '',
      packagingDetails: shipment.packagingDetails || '',
      invoiceValue: shipment.invoiceValue || '',
      currency: shipment.currency || 'USD',
      paymentTerms: shipment.paymentTerms || '',
      portOfLoading: shipment.portOfLoading || 'Mundra Port, India',
      portOfDischarge: shipment.portOfDischarge || '',
      containerNumbers: Array.isArray(shipment.containerNumbers)
        ? shipment.containerNumbers.join(', ')
        : shipment.containerNumbers || '',
      shippingLine: shipment.shippingLine || '',
      vesselName: shipment.vesselName || '',
      billOfLadingNumber: shipment.billOfLadingNumber || '',
      shippingBillNumber: shipment.shippingBillNumber || '',
      status: shipment.status || 'Confirmed Order',
      dispatchDate: shipment.dispatchDate ? shipment.dispatchDate.split('T')[0] : '',
      estimatedArrivalDate: shipment.estimatedArrivalDate ? shipment.estimatedArrivalDate.split('T')[0] : '',
      notes: shipment.notes || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEditing) {
        await updateShipment(currentId, formData);
      } else {
        await createShipment(formData);
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Error saving shipment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (shipmentId, newStatus, e) => {
    e.stopPropagation();
    try {
      await updateShipment(shipmentId, { status: newStatus });
      setShipments((prev) =>
        prev.map((s) => (s._id === shipmentId ? { ...s, status: newStatus } : s))
      );
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (shipment, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete consignment "${shipment.shipmentNumber}"?`)) return;
    try {
      await deleteShipment(shipment._id);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to delete shipment');
    }
  };

  const openDetailModal = async (shipmentId) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const res = await getShipmentById(shipmentId);
      setSelectedDetail(res);
    } catch (err) {
      alert(err.message || 'Failed to load shipment details.');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const statusList = [
    'Draft / Quotation',
    'Confirmed Order',
    'In Production & Packing',
    'Customs Clearance',
    'On Board / Shipped',
    'Delivered / Completed',
    'On Hold',
  ];

  const handleExportShipments = () => {
    downloadCsv(
      'nmc-crm-shipments',
      [
        { label: 'Shipment No', key: 'shipmentNumber' },
        { label: 'Buyer', value: (r) => r.buyer?.companyName || '' },
        { label: 'Country', value: (r) => r.buyer?.country || '' },
        { label: 'Commodity', key: 'commodity' },
        { label: 'Quantity', key: 'quantity' },
        { label: 'Invoice Value', key: 'invoiceValue' },
        { label: 'Currency', key: 'currency' },
        { label: 'Port of Loading', key: 'portOfLoading' },
        { label: 'Port of Discharge', key: 'portOfDischarge' },
        { label: 'BL Number', key: 'billOfLadingNumber' },
        { label: 'Shipping Bill', key: 'shippingBillNumber' },
        { label: 'Status', key: 'status' },
      ],
      shipments
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span>🚢 Export Consignments & Orders</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {shipments.length} Total
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track container dispatches, vessel details, customs stages, and attached commercial documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {shipments.length > 0 && (
            <button
              type="button"
              onClick={handleExportShipments}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              title="Download Shipments list as CSV for Excel"
            >
              ⬇ Export CSV
            </button>
          )}
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Consignment
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by consignment no, commodity, port, container, BL..."
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs text-slate-400 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Stages</option>
            {statusList.map((st) => (
              <option key={st} value={st}>
                {st}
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

      {/* Shipments List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading consignments...</p>
        </div>
      ) : shipments.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
          <p className="text-3xl mb-2">🚢</p>
          <h2 className="text-base font-bold text-white">No Consignments Found</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Create your first export consignment order to attach shipping bills, BLs, invoices, and photos.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
          >
            + Create Consignment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {shipments.map((s) => (
            <div
              key={s._id}
              onClick={() => openDetailModal(s._id)}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group flex flex-col justify-between hover:shadow-xl hover:shadow-black/50"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-white group-hover:text-emerald-400 transition-colors">
                        {s.shipmentNumber}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {s.buyer?.country || 'Export'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-300 mt-0.5 truncate">
                      {s.commodity} {s.quantity ? `(${s.quantity})` : ''}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      Buyer: <span className="text-slate-200 font-semibold">{s.buyer?.companyName || 'N/A'}</span>
                    </p>
                  </div>

                  {/* 1-Click Status Dropdown */}
                  <select
                    value={s.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleQuickStatusChange(s._id, e.target.value, e)}
                    className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-slate-950 border border-slate-800 text-emerald-400 focus:outline-none focus:border-emerald-500 flex-shrink-0"
                  >
                    {statusList.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Ports & Logistics details */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 mt-3">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Port of Loading</span>
                    <span className="font-medium text-slate-200 truncate block">
                      📍 {s.portOfLoading || 'Mundra Port'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Port of Discharge</span>
                    <span className="font-medium text-teal-300 truncate block">
                      🏁 {s.portOfDischarge || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Containers</span>
                    <span className="font-mono text-slate-300 truncate block">
                      {s.containerNumbers?.length > 0 ? s.containerNumbers.join(', ') : 'Not assigned'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Invoice Value</span>
                    <span className="font-bold text-emerald-400 truncate block">
                      {s.invoiceValue ? `${s.currency} ${Number(s.invoiceValue).toLocaleString()}` : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-400 bg-slate-950/70 px-2 py-0.5 rounded-lg">
                    📁 {s.documentsCount || 0} Documents
                  </span>
                  {s.billOfLadingNumber && (
                    <span className="text-[10px] text-teal-400 font-mono bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                      BL: {s.billOfLadingNumber}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    to={`/crm/documents?action=upload&shipmentId=${s._id}&buyerId=${s.buyer?._id || ''}`}
                    onClick={(e) => e.stopPropagation()}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                  >
                    + Upload Doc
                  </Link>
                  <button
                    onClick={(e) => openEditModal(s, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Edit Shipment"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => handleDelete(s, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Shipment"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT SHIPMENT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full my-8 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-white mb-1">
              {isEditing ? 'Edit Consignment Order' : 'Create Export Consignment'}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Track container bookings, vessel info, and export documentation stages.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Select Buyer / Importer *
                  </label>
                  <select
                    required
                    value={formData.buyer}
                    onChange={(e) => setFormData({ ...formData, buyer: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">-- Choose Buyer --</option>
                    {buyers.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.companyName} ({b.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Consignment No (Auto or Custom)
                  </label>
                  <input
                    type="text"
                    value={formData.shipmentNumber}
                    onChange={(e) => setFormData({ ...formData, shipmentNumber: e.target.value })}
                    placeholder="e.g. EXP-2026-001 (Leave blank to auto-generate)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Commodity / Product *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.commodity}
                    onChange={(e) => setFormData({ ...formData, commodity: e.target.value })}
                    placeholder="e.g. Basmati Rice 1121 Steam"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Quantity / Volume
                  </label>
                  <input
                    type="text"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="e.g. 2 x 40ft HQ (50 MT)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Invoice Value
                  </label>
                  <input
                    type="number"
                    value={formData.invoiceValue}
                    onChange={(e) => setFormData({ ...formData, invoiceValue: e.target.value })}
                    placeholder="e.g. 45000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Currency
                  </label>
                  <select
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="AED">AED (AED)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="SAR">SAR (SAR)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Port of Loading
                  </label>
                  <input
                    type="text"
                    value={formData.portOfLoading}
                    onChange={(e) => setFormData({ ...formData, portOfLoading: e.target.value })}
                    placeholder="e.g. Mundra Port, Gujarat"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Port of Discharge
                  </label>
                  <input
                    type="text"
                    value={formData.portOfDischarge}
                    onChange={(e) => setFormData({ ...formData, portOfDischarge: e.target.value })}
                    placeholder="e.g. Jebel Ali Port, UAE"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Container Numbers
                  </label>
                  <input
                    type="text"
                    value={formData.containerNumbers}
                    onChange={(e) => setFormData({ ...formData, containerNumbers: e.target.value })}
                    placeholder="e.g. MSCU1234567, MEDU7654321"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Shipping Line / Carrier
                  </label>
                  <input
                    type="text"
                    value={formData.shippingLine}
                    onChange={(e) => setFormData({ ...formData, shippingLine: e.target.value })}
                    placeholder="e.g. Maersk / MSC / Hapag"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Bill of Lading (BL) Number
                  </label>
                  <input
                    type="text"
                    value={formData.billOfLadingNumber}
                    onChange={(e) => setFormData({ ...formData, billOfLadingNumber: e.target.value })}
                    placeholder="e.g. MEDUAA123456"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Shipping Bill Number
                  </label>
                  <input
                    type="text"
                    value={formData.shippingBillNumber}
                    onChange={(e) => setFormData({ ...formData, shippingBillNumber: e.target.value })}
                    placeholder="e.g. 7894561 / 15-09-2026"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Shipping Stage / Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {statusList.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Dispatch Date
                  </label>
                  <input
                    type="date"
                    value={formData.dispatchDate}
                    onChange={(e) => setFormData({ ...formData, dispatchDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Internal Notes & Specifications
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="LC conditions, special fumigation requirements, seal numbers..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : isEditing ? 'Update Consignment' : 'Save Consignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHIPMENT DETAIL MODAL */}
      {detailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-3xl w-full my-8 shadow-2xl relative max-h-[90vh] flex flex-col">
            <button
              onClick={() => setDetailModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            {detailLoading ? (
              <div className="py-20 flex flex-col items-center justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin mb-3" />
                <p className="text-xs text-slate-400 font-mono">Loading Consignment...</p>
              </div>
            ) : selectedDetail?.shipment ? (
              <div className="overflow-y-auto pr-2 space-y-6">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🚢</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-mono font-bold text-white">
                          {selectedDetail.shipment.shipmentNumber}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {selectedDetail.shipment.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium mt-0.5">
                        {selectedDetail.shipment.commodity} • {selectedDetail.shipment.buyer?.companyName} ({selectedDetail.shipment.buyer?.country})
                      </p>
                    </div>
                  </div>
                </div>

                {/* Logistics Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 block">Loading Port</span>
                    <span className="font-semibold text-slate-200">
                      {selectedDetail.shipment.portOfLoading || 'Mundra'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Discharge Port</span>
                    <span className="font-semibold text-teal-300">
                      {selectedDetail.shipment.portOfDischarge || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">BL Number</span>
                    <span className="font-mono text-slate-200">
                      {selectedDetail.shipment.billOfLadingNumber || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Shipping Bill</span>
                    <span className="font-mono text-slate-200">
                      {selectedDetail.shipment.shippingBillNumber || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Invoice Value</span>
                    <span className="font-bold text-emerald-400">
                      {selectedDetail.shipment.invoiceValue ? `${selectedDetail.shipment.currency} ${Number(selectedDetail.shipment.invoiceValue).toLocaleString()}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Shipping Line</span>
                    <span className="font-semibold text-slate-200">
                      {selectedDetail.shipment.shippingLine || '—'}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-500 block">Containers</span>
                    <span className="font-mono text-slate-200">
                      {selectedDetail.shipment.containerNumbers?.join(', ') || '—'}
                    </span>
                  </div>
                </div>

                {/* Attached Documents */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-white">
                      Attached Documents & Photos ({selectedDetail.documents?.length || 0})
                    </h3>
                    <Link
                      to={`/crm/documents?action=upload&shipmentId=${selectedDetail.shipment._id}&buyerId=${selectedDetail.shipment.buyer?._id || ''}`}
                      className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                    >
                      + Add Document
                    </Link>
                  </div>

                  {selectedDetail.documents?.length === 0 ? (
                    <div className="p-8 text-center bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                      <p className="text-xs text-slate-400">No export documents attached to this consignment yet.</p>
                      <Link
                        to={`/crm/documents?action=upload&shipmentId=${selectedDetail.shipment._id}&buyerId=${selectedDetail.shipment.buyer?._id || ''}`}
                        className="mt-2 inline-block text-xs font-bold text-emerald-400 hover:underline"
                      >
                        Upload Commercial Invoice / BL now
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedDetail.documents.map((doc) => (
                        <div
                          key={doc._id}
                          className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-base">{doc.documentType.includes('Photo') ? '📸' : '📄'}</span>
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate">{doc.title}</p>
                              <p className="text-[10px] text-emerald-400">{doc.documentType}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {doc.googleDriveViewLink && (
                              <a
                                href={doc.googleDriveViewLink}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 rounded bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-semibold"
                              >
                                Drive ↗
                              </a>
                            )}
                            {doc.localUrl && (
                              <a
                                href={doc.localUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold"
                              >
                                Preview
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
