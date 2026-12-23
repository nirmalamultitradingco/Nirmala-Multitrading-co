/**
 * @file CrmDashboard.jsx
 * @description Export CRM overview dashboard with buyer, shipment, and document metrics.
 */
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getCrmStats, getShipments } from '../../api/crm.js';

export default function CrmDashboard() {
  const [data, setData] = useState(null);
  const [allShipments, setAllShipments] = useState([]);
  const [lastUpdated, setLastUpdated] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      const [res, shipRes] = await Promise.all([
        getCrmStats(),
        getShipments().catch(() => ({ shipments: [] })),
      ]);
      setData(res);
      setAllShipments(Array.isArray(shipRes?.shipments) ? shipRes.shipments : []);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load CRM stats.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pipelineSummary = useMemo(() => {
    const stages = [
      { label: 'Draft / Quotation', color: 'bg-slate-400' },
      { label: 'Confirmed Order', color: 'bg-sky-400' },
      { label: 'In Production & Packing', color: 'bg-amber-400' },
      { label: 'Customs Clearance', color: 'bg-purple-400' },
      { label: 'On Board / Shipped', color: 'bg-emerald-400' },
      { label: 'Delivered / Completed', color: 'bg-teal-400' },
    ];
    const counts = {};
    let totalValueUsd = 0;
    allShipments.forEach((s) => {
      counts[s.status] = (counts[s.status] || 0) + 1;
      const val = Number(s.invoiceValue);
      if (!isNaN(val) && val > 0) totalValueUsd += val;
    });
    return {
      stages: stages.map((st) => ({ ...st, count: counts[st.label] || 0 })),
      totalCount: allShipments.length,
      totalValueUsd,
    };
  }, [allShipments]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin mb-4" />
        <p className="text-xs font-mono uppercase tracking-widest text-slate-400">
          Loading Export Dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
        <p className="font-semibold">Unable to load CRM Dashboard</p>
        <p className="text-sm mt-1">{error}</p>
        <button
          onClick={loadData}
          className="mt-4 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats, driveStatus, recentShipments = [], recentDocuments = [] } = data || {};

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800/80 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Live Operations
            </span>
            <span className="text-xs text-slate-400">Global Trade Management</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Export CRM & Document Vault
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Manage international buyers, export consignments, shipping bills, BLs, invoices, and automated Google Drive cloud backups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all disabled:opacity-50"
            title="Refresh live metrics"
          >
            <span className={refreshing ? 'animate-spin inline-block' : ''}>↻</span>
            <span>{lastUpdated ? `Updated ${lastUpdated}` : 'Refresh'}</span>
          </button>
          <Link
            to="/crm/documents?action=upload"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Upload Document
          </Link>
          <Link
            to="/crm/buyers?action=new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
          >
            + New Buyer
          </Link>
          <Link
            to="/crm/shipments?action=new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
          >
            + New Consignment
          </Link>
        </div>
      </div>

      {/* Google Drive Status Alert Banner */}
      <div
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          driveStatus?.connected
            ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-200'
            : 'bg-amber-950/30 border-amber-800/40 text-amber-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl ${
              driveStatus?.connected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            ☁️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold">
                {driveStatus?.connected ? 'Gmail Google Drive Sync Active' : 'Google Drive Not Connected'}
              </h2>
              <span className={`w-2 h-2 rounded-full ${driveStatus?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {driveStatus?.connected
                ? `Uploaded photos & documents save directly to Gmail folder: "${driveStatus.folderName}"`
                : 'Documents are currently saving in database vault. Connect your Gmail Drive for instant auto-upload.'}
            </p>
          </div>
        </div>
        <Link
          to="/crm/settings"
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-white transition-colors"
        >
          {driveStatus?.connected ? 'View Drive Settings →' : 'Connect Gmail Drive Now →'}
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Buyers */}
        <Link
          to="/crm/buyers"
          className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all hover:shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Buyers</span>
            <span className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              🏢
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats?.totalBuyers || 0}</span>
            <span className="text-xs text-blue-400 font-semibold group-hover:underline">View all →</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Importers & trade partners</p>
        </Link>

        {/* Consignments */}
        <Link
          to="/crm/shipments"
          className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all hover:shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Consignments</span>
            <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              🚢
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats?.totalShipments || 0}</span>
            <span className="text-xs text-emerald-400 font-semibold group-hover:underline">Track all →</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {stats?.activeShipmentsCount || 0} active in transit
          </p>
        </Link>

        {/* Document Vault */}
        <Link
          to="/crm/documents"
          className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all hover:shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Stored Documents</span>
            <span className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              📁
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats?.totalDocuments || 0}</span>
            <span className="text-xs text-purple-400 font-semibold group-hover:underline">Open Vault →</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Invoices, BLs, photos & custom bills</p>
        </Link>

        {/* Google Drive Synced */}
        <Link
          to="/crm/documents"
          className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all hover:shadow-xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Drive Cloud Synced</span>
            <span className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 group-hover:scale-110 transition-transform">
              ☁️
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{stats?.driveSyncedCount || 0}</span>
            <span className="text-xs text-teal-400 font-semibold group-hover:underline">Files →</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Directly in your Gmail Drive</p>
        </Link>
      </div>

      {/* Live Shipment Pipeline Overview */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-white">Export Order Pipeline</h2>
            <p className="text-xs text-slate-400">Live breakdown of consignments by shipping stage</p>
          </div>
          {pipelineSummary.totalValueUsd > 0 && (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-right self-start sm:self-auto">
              <span className="block text-[10px] font-mono uppercase text-emerald-300/80">Total Logged Value</span>
              <span className="text-sm font-black text-emerald-300">
                ${pipelineSummary.totalValueUsd.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {pipelineSummary.stages.map((st) => {
            const pct = pipelineSummary.totalCount > 0
              ? Math.round((st.count / pipelineSummary.totalCount) * 100)
              : 0;
            return (
              <Link
                key={st.label}
                to="/crm/shipments"
                className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 transition flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className={`w-2 h-2 rounded-full ${st.color}`} />
                  <span className="text-lg font-black text-white">{st.count}</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-300 leading-tight line-clamp-2 min-h-[1.8rem]">
                  {st.label}
                </p>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full ${st.color} transition-all duration-500`} style={{ width: `${pct}%` }} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Grid: Recent Shipments & Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Consignments */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Recent Export Consignments</h2>
              <p className="text-xs text-slate-400">Track container status and shipping stages</p>
            </div>
            <Link
              to="/crm/shipments"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              View All ({stats?.totalShipments || 0}) →
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {recentShipments.length === 0 ? (
              <div className="text-center py-10 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                <p className="text-xs text-slate-500">No export consignments recorded yet.</p>
                <Link
                  to="/crm/shipments?action=new"
                  className="mt-2 inline-block text-xs font-bold text-emerald-400 hover:underline"
                >
                  + Add first shipment
                </Link>
              </div>
            ) : (
              recentShipments.map((s) => (
                <Link
                  key={s._id}
                  to={`/crm/shipments?id=${s._id}`}
                  className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 flex items-center justify-between gap-3 transition-colors block group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {s.shipmentNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {s.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 truncate mt-0.5 font-medium">
                      {s.commodity}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      Buyer: {s.buyer?.companyName || 'N/A'} ({s.buyer?.country || 'Global'})
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-bold text-slate-200">
                      {s.invoiceValue ? `${s.currency || 'USD'} ${Number(s.invoiceValue).toLocaleString()}` : '—'}
                    </span>
                    <p className="text-[10px] text-slate-400">
                      {s.portOfDischarge ? `→ ${s.portOfDischarge}` : 'Port pending'}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Recent Vaulted Documents</h2>
              <p className="text-xs text-slate-400">Invoices, BLs, bills & container photos</p>
            </div>
            <Link
              to="/crm/documents"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Vault ({stats?.totalDocuments || 0}) →
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {recentDocuments.length === 0 ? (
              <div className="text-center py-10 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
                <p className="text-xs text-slate-500">No documents saved in vault yet.</p>
                <Link
                  to="/crm/documents?action=upload"
                  className="mt-2 inline-block text-xs font-bold text-emerald-400 hover:underline"
                >
                  + Upload first export document
                </Link>
              </div>
            ) : (
              recentDocuments.map((doc) => (
                <div
                  key={doc._id}
                  className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0 text-base">
                      {doc.documentType.includes('Photo') ? '📸' : doc.documentType.includes('Invoice') ? '🧾' : '📄'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{doc.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-emerald-400 font-medium">
                          {doc.documentType}
                        </span>
                        {doc.buyer && (
                          <span className="text-[10px] text-slate-400 truncate">
                            • {doc.buyer.companyName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {doc.googleDriveViewLink && (
                      <a
                        href={doc.googleDriveViewLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        title="Open in Google Drive"
                      >
                        <span>Drive</span>
                        <span className="text-[9px]">↗</span>
                      </a>
                    )}
                    {doc.localUrl && (
                      <a
                        href={doc.localUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-colors"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
