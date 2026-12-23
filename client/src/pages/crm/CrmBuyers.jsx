/**
 * @file CrmBuyers.jsx
 * @description Export CRM buyer directory CRUD management.
 */
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBuyers, createBuyer, updateBuyer, deleteBuyer, getBuyerById } from '../../api/crm.js';
import { downloadCsv } from '../../utils/csvExport.js';

export default function CrmBuyers() {
  const [searchParams] = useSearchParams();
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [error, setError] = useState('');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Detail drawer state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedBuyerDetail, setSelectedBuyerDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Form State
  const initialForm = {
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    whatsapp: '',
    country: '',
    city: '',
    destinationPort: '',
    address: '',
    taxId: '',
    status: 'Active Buyer',
    notes: '',
  };
  const [formData, setFormData] = useState(initialForm);

  const loadBuyers = async () => {
    try {
      setLoading(true);
      const res = await getBuyers({ search, status: statusFilter });
      setBuyers(res.buyers || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load buyers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBuyers();
  }, [statusFilter]);

  // Handle URL action (e.g. /crm/buyers?action=new)
  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openAddModal();
    }
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadBuyers();
  };

  const openAddModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (buyer, e) => {
    e.stopPropagation();
    setIsEditing(true);
    setCurrentId(buyer._id);
    setFormData({
      companyName: buyer.companyName || '',
      contactPerson: buyer.contactPerson || '',
      email: buyer.email || '',
      phone: buyer.phone || '',
      whatsapp: buyer.whatsapp || '',
      country: buyer.country || '',
      city: buyer.city || '',
      destinationPort: buyer.destinationPort || '',
      address: buyer.address || '',
      taxId: buyer.taxId || '',
      status: buyer.status || 'Active Buyer',
      notes: buyer.notes || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEditing) {
        await updateBuyer(currentId, formData);
      } else {
        await createBuyer(formData);
      }
      setModalOpen(false);
      loadBuyers();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Error saving buyer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (buyer, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${buyer.companyName}"?`)) return;
    try {
      await deleteBuyer(buyer._id);
      loadBuyers();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Error deleting buyer');
    }
  };

  const openDetailModal = async (buyerId) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    try {
      const res = await getBuyerById(buyerId);
      setSelectedBuyerDetail(res);
    } catch (err) {
      alert(err.message || 'Failed to load buyer details.');
      setDetailModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleExportBuyers = () => {
    downloadCsv(
      'nmc-crm-buyers',
      [
        { label: 'Company Name', key: 'companyName' },
        { label: 'Contact Person', key: 'contactPerson' },
        { label: 'Email', key: 'email' },
        { label: 'Phone', key: 'phone' },
        { label: 'WhatsApp', key: 'whatsapp' },
        { label: 'Country', key: 'country' },
        { label: 'City', key: 'city' },
        { label: 'Destination Port', key: 'destinationPort' },
        { label: 'Tax ID', key: 'taxId' },
        { label: 'Status', key: 'status' },
      ],
      buyers
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
            <span>🏢 Buyers & Importers Directory</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {buyers.length} Total
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Global buyers, destination ports, and associated export consignments & documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {buyers.length > 0 && (
            <button
              type="button"
              onClick={handleExportBuyers}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              title="Download Buyers list as CSV for Excel"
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
            Register New Buyer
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
              placeholder="Search by company, country, contact, port or email..."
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
            <option value="All">All Statuses</option>
            <option value="Active Buyer">Active Buyer</option>
            <option value="Prospect / Lead">Prospect / Lead</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Buyers List Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-slate-400 font-mono">Loading buyers directory...</p>
        </div>
      ) : buyers.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-dashed border-slate-800">
          <p className="text-3xl mb-2">🏢</p>
          <h2 className="text-base font-bold text-white">No Buyers Found</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Get started by adding your international buyers, importers, and trading partners.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
          >
            + Add First Buyer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buyers.map((buyer) => (
            <div
              key={buyer._id}
              onClick={() => openDetailModal(buyer._id)}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group flex flex-col justify-between hover:shadow-xl hover:shadow-black/50"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                      {buyer.companyName}
                    </h2>
                    <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                      <span>🌍</span> {buyer.country} {buyer.city ? `• ${buyer.city}` : ''}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${
                      buyer.status === 'Active Buyer'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : buyer.status === 'Prospect / Lead'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    }`}
                  >
                    {buyer.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 mt-3 pt-3 border-t border-slate-800/80">
                  {buyer.contactPerson && (
                    <p className="flex items-center gap-2 truncate">
                      <span className="text-slate-500">Contact:</span>
                      <span className="font-medium">{buyer.contactPerson}</span>
                    </p>
                  )}
                  {buyer.destinationPort && (
                    <p className="flex items-center gap-2 truncate">
                      <span className="text-slate-500">Dest. Port:</span>
                      <span className="font-medium text-teal-300">{buyer.destinationPort}</span>
                    </p>
                  )}
                  {buyer.email && (
                    <p className="flex items-center gap-2 truncate">
                      <span className="text-slate-500">Email:</span>
                      <span className="text-slate-300 truncate">{buyer.email}</span>
                    </p>
                  )}
                  {buyer.phone && (
                    <p className="flex items-center gap-2 truncate">
                      <span className="text-slate-500">Phone:</span>
                      <span className="text-slate-300">{buyer.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-slate-400 bg-slate-950/70 px-2 py-1 rounded-lg">
                  🚢 {buyer.totalShipmentsCount || 0} Consignments
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => openEditModal(buyer, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Edit Buyer"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => handleDelete(buyer, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Buyer"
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

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-xl w-full my-8 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-white mb-1">
              {isEditing ? 'Edit Buyer Profile' : 'Register New Buyer'}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Details will be linked across all export documents and shipping bills.
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Company / Importer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Al-Madina Food Trading LLC"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="e.g. United Arab Emirates"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    City / State
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Dubai"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Port of Destination
                  </label>
                  <input
                    type="text"
                    value={formData.destinationPort}
                    onChange={(e) => setFormData({ ...formData, destinationPort: e.target.value })}
                    placeholder="e.g. Jebel Ali Port"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Contact Person Name
                  </label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. Mohammed Tariq"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. import@almadina.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +971 50 123 4567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    VAT / Tax ID / Import License
                  </label>
                  <input
                    type="text"
                    value={formData.taxId}
                    onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                    placeholder="e.g. TRN 100234567800003"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Active Buyer">Active Buyer</option>
                    <option value="Prospect / Lead">Prospect / Lead</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Office / Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Warehouse / Consignee delivery address..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Internal Notes
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Payment terms agreed, special packaging requirements, etc."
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
                  {submitting ? 'Saving...' : isEditing ? 'Update Buyer' : 'Create Buyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUYER DETAIL MODAL / DRAWER */}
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
                <p className="text-xs text-slate-400 font-mono">Loading Buyer Dossier...</p>
              </div>
            ) : selectedBuyerDetail?.buyer ? (
              <div className="overflow-y-auto pr-2 space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏢</span>
                    <h2 className="text-xl font-bold text-white">
                      {selectedBuyerDetail.buyer.companyName}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {selectedBuyerDetail.buyer.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {selectedBuyerDetail.buyer.country} {selectedBuyerDetail.buyer.city ? `• ${selectedBuyerDetail.buyer.city}` : ''}
                    {selectedBuyerDetail.buyer.destinationPort ? ` • Port: ${selectedBuyerDetail.buyer.destinationPort}` : ''}
                  </p>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 block">Contact Person</span>
                    <span className="font-semibold text-slate-200">
                      {selectedBuyerDetail.buyer.contactPerson || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Phone</span>
                    <span className="font-semibold text-slate-200">
                      {selectedBuyerDetail.buyer.phone || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Email</span>
                    <span className="font-semibold text-slate-200 truncate block">
                      {selectedBuyerDetail.buyer.email || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Tax / VAT ID</span>
                    <span className="font-semibold text-slate-200">
                      {selectedBuyerDetail.buyer.taxId || '—'}
                    </span>
                  </div>
                </div>

                {/* Linked Shipments */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center justify-between">
                    <span>Export Consignments ({selectedBuyerDetail.shipments?.length || 0})</span>
                  </h3>
                  {selectedBuyerDetail.shipments?.length === 0 ? (
                    <p className="text-xs text-slate-500 italic p-3 bg-slate-950/40 rounded-xl">
                      No consignments linked to this buyer yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedBuyerDetail.shipments.map((s) => (
                        <div
                          key={s._id}
                          className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-white">{s.shipmentNumber}</span>
                            <span className="ml-2 text-slate-400 font-medium">{s.commodity}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-emerald-400 font-semibold">
                              {s.currency} {Number(s.invoiceValue || 0).toLocaleString()}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {s.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Linked Documents & Photos */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center justify-between">
                    <span>Linked Documents & Photos ({selectedBuyerDetail.documents?.length || 0})</span>
                  </h3>
                  {selectedBuyerDetail.documents?.length === 0 ? (
                    <p className="text-xs text-slate-500 italic p-3 bg-slate-950/40 rounded-xl">
                      No documents uploaded for this buyer yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedBuyerDetail.documents.map((doc) => (
                        <div
                          key={doc._id}
                          className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span>{doc.documentType.includes('Photo') ? '📸' : '📄'}</span>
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
                                className="px-2 py-1 rounded bg-teal-500/10 text-teal-300 border border-teal-500/30 text-[10px] font-semibold"
                              >
                                Drive ↗
                              </a>
                            )}
                            {doc.localUrl && (
                              <a
                                href={doc.localUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold"
                              >
                                View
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
