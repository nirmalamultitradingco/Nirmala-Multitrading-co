/**
 * @file CrmLayout.jsx
 * @description Private Export CRM layout shell with navigation sidebar and responsive top bar.
 */
import { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getDriveStatus } from '../../api/crm.js';
import BackButton from '../BackButton.jsx';

export default function CrmLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [driveStatus, setDriveStatus] = useState({ connected: false, message: 'Checking...' });
  const [driveLoading, setDriveLoading] = useState(true);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  // Global Ctrl+K / Cmd+K shortcut for instant CRM Quick Jump
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        setCmdQuery('');
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pageTitleMap = {
    dashboard: 'Dashboard Overview',
    buyers: 'Buyers & Importers',
    shipments: 'Shipments & Orders',
    documents: 'Document Vault & Photos',
    settings: 'Google Drive & Setup',
  };
  const currentKey = location.pathname.replace('/crm/', '').split('/')[0] || 'dashboard';
  const currentTitle = pageTitleMap[currentKey] || 'Export Portal';

  const quickCommands = [
    { label: 'Dashboard Overview', desc: 'KPIs, shipment pipeline & recent files', to: '/crm/dashboard', icon: '📊' },
    { label: 'Buyers & Importers', desc: 'View, search & export buyer directory', to: '/crm/buyers', icon: '🏢' },
    { label: 'Add New Buyer', desc: 'Register an international importer', to: '/crm/buyers?action=new', icon: '➕' },
    { label: 'Shipments & Orders', desc: 'Track containers, vessels & customs', to: '/crm/shipments', icon: '🚢' },
    { label: 'Create New Consignment', desc: 'Start a new export order record', to: '/crm/shipments?action=new', icon: '📦' },
    { label: 'Document Vault & Photos', desc: 'BLs, invoices, packing lists & photos', to: '/crm/documents', icon: '📁' },
    { label: 'Upload Export Document', desc: 'Save to vault & sync Google Drive', to: '/crm/documents?action=upload', icon: '☁️' },
    { label: 'Google Drive & Setup', desc: 'Configure automated Gmail Drive sync', to: '/crm/settings', icon: '⚙️' },
    { label: 'Website Admin CMS', desc: 'Switch back to main Admin Panel', to: '/admin', icon: '🛠️' },
  ];
  const filteredCommands = quickCommands.filter((c) => {
    const q = cmdQuery.trim().toLowerCase();
    return !q || c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
  });

  useEffect(() => {
    let mounted = true;
    getDriveStatus()
      .then((data) => {
        if (mounted && data.status) {
          setDriveStatus(data.status);
        }
      })
      .catch(() => {
        if (mounted) {
          setDriveStatus({ connected: false, message: 'Drive not connected' });
        }
      })
      .finally(() => {
        if (mounted) setDriveLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    {
      to: '/crm/dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
        </svg>
      ),
    },
    {
      to: '/crm/buyers',
      label: 'Buyers & Importers',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      to: '/crm/shipments',
      label: 'Shipments & Orders',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      to: '/crm/documents',
      label: 'Document Vault & Photos',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      to: '/crm/settings',
      label: 'Google Drive & Setup',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 00-9.78 2.096A4.001 4.001 0 003 15z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="crm-portal admin-panel min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row antialiased selection:bg-emerald-500 selection:text-white overflow-x-clip">
      {/* Mobile Header */}
      <header className="md:hidden bg-slate-900 border-b border-slate-800 px-3.5 py-3 flex items-center justify-between gap-2 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              NMC Trade CRM
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Export Document Hub</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BackButton
            fallbackTo={currentKey === 'dashboard' ? '/admin' : '/crm/dashboard'}
            label="Back"
            variant="crm"
            className="px-2.5 py-1 text-[11px]"
          />
          <Link
            to="/crm/settings"
            className={`hidden xs:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              driveStatus.connected
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50'
                : 'bg-amber-950/60 text-amber-300 border-amber-700/50'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${driveStatus.connected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            <span>{driveStatus.connected ? 'Drive Active' : 'Drive Pending'}</span>
          </Link>
        </div>
      </header>

      {/* Sidebar for Desktop & Mobile Overlay */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold text-lg">
              🚢
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">NMC EXPORT</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  CRM
                </span>
              </div>
              <p className="text-xs text-slate-400">Trade & Document Vault</p>
            </div>
          </div>
        </div>

        {/* Google Drive Status Widget in Sidebar */}
        <div className="mx-4 mt-4 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
              </svg>
              Gmail Drive Sync
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                driveStatus.connected
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${driveStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
              {driveStatus.connected ? 'Connected' : 'Setup Required'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {driveStatus.connected ? `Folder: ${driveStatus.folderName || 'Active'}` : 'Click to configure Drive sync'}
          </p>
          {!driveStatus.connected && (
            <Link
              to="/crm/settings"
              className="mt-2 block text-center text-xs font-semibold py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition-colors"
            >
              Connect Gmail Drive →
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Operations & Documents
          </p>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-semibold shadow-lg shadow-emerald-600/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-800/80">
            <p className="px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
              System & Navigation
            </p>
            <Link
              to="/admin"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
            >
              <span className="flex items-center gap-3">
                <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Website Admin Panel
              </span>
              <span className="text-xs text-slate-500 font-mono">↗</span>
            </Link>
          </div>
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs uppercase">
                {user?.name?.[0] || 'A'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'admin@nmc.com'}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/crm/login');
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign Out"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay backdrop for mobile */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-950">
        {/* Top bar on Desktop */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-md sticky top-0 z-30 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BackButton
              fallbackTo={currentKey === 'dashboard' ? '/admin' : '/crm/dashboard'}
              label="Back"
              variant="crm"
            />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white truncate">
                {currentTitle}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Confidential Backend Export &amp; Trade Documentation System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Ctrl+K Quick Jump Button */}
            <button
              type="button"
              onClick={() => {
                setCmdQuery('');
                setCmdOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-emerald-500/50 text-xs text-slate-300 hover:text-white transition"
              title="Quick Jump (Ctrl+K)"
            >
              <span>🔍</span>
              <span className="hidden lg:inline">Quick Jump</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-400 border border-slate-700">
                Ctrl+K
              </kbd>
            </button>
            {/* Quick Bridge Switchers */}
            <div className="hidden xl:flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 p-1">
              <Link
                to="/"
                target="_blank"
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5"
                title="Open Public Website"
              >
                <span>🌐</span> Live Site ↗
              </Link>
              <Link
                to="/admin"
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5"
                title="Go to Admin CMS"
              >
                <span>⚙️</span> Admin CMS
              </Link>
              <Link
                to="/admin/content?tab=page_sections_cms"
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition flex items-center gap-1.5"
                title="Manage Custom Page Sections"
              >
                <span>🧩</span> Page Sections
              </Link>
            </div>

            <Link
              to="/crm/settings"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                driveStatus.connected
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/60'
                  : 'bg-amber-950/60 text-amber-300 border-amber-700/60 hover:bg-amber-900/60'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${driveStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
              <span>{driveStatus.connected ? 'Gmail Google Drive Synced' : 'Drive Setup Required'}</span>
            </Link>

            <Link
              to="/crm/documents?action=upload"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload Document
            </Link>
          </div>
        </header>

        {/* Page Render Container */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0 overflow-x-clip">
          <Outlet />
        </main>
      </div>

      {/* CRM Quick Jump Command Palette (Ctrl+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
              <span className="text-slate-400">🔍</span>
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to buyers, shipments, upload document..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-xs font-mono text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCommands.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8">No matching CRM action found.</p>
              ) : (
                filteredCommands.map((cmd) => (
                  <button
                    key={cmd.to}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      navigate(cmd.to);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-emerald-500/15 hover:text-white transition group"
                  >
                    <span className="text-lg shrink-0">{cmd.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-100 group-hover:text-emerald-300 truncate">
                        {cmd.label}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{cmd.desc}</p>
                    </div>
                    <span className="text-xs text-slate-500 group-hover:text-emerald-400">→</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
