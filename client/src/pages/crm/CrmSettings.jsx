/**
 * @file CrmSettings.jsx
 * @description Export CRM configuration and integration settings page.
 */
import { useState, useEffect } from 'react';
import { getDriveStatus, saveDriveSettings } from '../../api/crm.js';

export default function CrmSettings() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    clientEmail: '',
    privateKey: '',
    folderId: '',
  });

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await getDriveStatus();
      setStatus(res.status);
      if (res.configPreview) {
        setFormData((prev) => ({
          ...prev,
          clientEmail: res.configPreview.clientEmail || '',
          folderId: res.configPreview.folderId || '',
        }));
      }
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to check Google Drive status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleTestNow = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await getDriveStatus();
      setStatus(res.status);
      setTestResult(res.status);
    } catch (err) {
      setTestResult({ connected: false, message: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setTestResult(null);
    try {
      const res = await saveDriveSettings(formData);
      setStatus(res.testResult);
      setTestResult(res.testResult);
      alert(res.message || 'Google Drive configuration saved!');
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
          <span>☁️ Gmail Google Drive Cloud Storage</span>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${
              status?.connected
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}
          >
            {status?.connected ? '✓ Drive Connected' : 'Setup Required'}
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure direct 24/7 background syncing so all export documents and photos upload into your personal Gmail Google Drive folder.
        </p>
      </div>

      {/* Current Connection Status Box */}
      <div
        className={`p-6 rounded-3xl border ${
          status?.connected
            ? 'bg-emerald-950/20 border-emerald-800/40'
            : 'bg-slate-900/80 border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${
                status?.connected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              ☁️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  {status?.connected ? 'Google Drive Service is Active' : 'Google Drive is Not Configured'}
                </h2>
                <span className={`w-2.5 h-2.5 rounded-full ${status?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {status?.message || 'Check your Google Cloud Service Account credentials below.'}
              </p>
              {status?.folderName && (
                <p className="text-xs text-emerald-300 font-semibold mt-2">
                  Target Gmail Folder: <span className="underline font-mono">"{status.folderName}"</span>
                </p>
              )}
            </div>
          </div>

          <button
            onClick={handleTestNow}
            disabled={testing}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-2"
          >
            {testing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Testing Connection...</span>
              </>
            ) : (
              <>
                <span>🔄 Test Connection</span>
              </>
            )}
          </button>
        </div>

        {testResult && (
          <div
            className={`mt-4 p-4 rounded-xl text-xs ${
              testResult.connected
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
                : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
            }`}
          >
            <p className="font-bold">{testResult.connected ? 'Connection Success!' : 'Connection Failed:'}</p>
            <p className="mt-0.5">{testResult.message}</p>
          </div>
        )}
      </div>

      {/* Step by Step Setup Guide */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <span>📖</span> How to connect your Gmail Google Drive (Simple 4-Step Guide)
        </h2>
        <p className="text-xs text-slate-400">
          Ye setup 2 minute ka hai. Iske baad aapke saare documents aur photos seedha aapke personal Google Drive me aane lagenge:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">1</span>
              <span>Google Cloud Console me Service Account banayein</span>
            </div>
            <p className="text-slate-400 mt-1">
              Google Cloud Console me jayein, "Google Drive API" ko Enable karein, aur ek free "Service Account" create karein.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">2</span>
              <span>Service Account Key download karein</span>
            </div>
            <p className="text-slate-400 mt-1">
              Service Account me "Keys" tab par click karke JSON Key download karein. Usme <span className="font-mono text-slate-300">client_email</span> aur <span className="font-mono text-slate-300">private_key</span> mil jayegi.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">3</span>
              <span>Apne Gmail Drive me Folder Share karein</span>
            </div>
            <p className="text-slate-400 mt-1">
              Apne Gmail Google Drive me ek folder banayein (e.g. <span className="font-mono text-slate-300">NMC Export Documents</span>). Folder par Right Click karein -&gt; Share -&gt; Service Account ka email paste karein with <span className="text-emerald-400 font-semibold">"Editor"</span> permission!
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 font-bold text-emerald-400 mb-1">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">4</span>
              <span>Folder ID aur Credentials yahan paste karein</span>
            </div>
            <p className="text-slate-400 mt-1">
              Aapke drive folder URL me se Folder ID copy karein (<span className="font-mono text-slate-300">drive.google.com/drive/folders/&lt;FOLDER_ID&gt;</span>) aur neeche diye gaye form me Save karein.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8">
        <h2 className="text-base font-bold text-white mb-1">
          Google Service Account Credentials
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Aap ye credentials yahan form me save kar sakte hain ya server ke <span className="font-mono text-emerald-400">.env</span> file me set kar sakte hain.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Service Account Email *
            </label>
            <input
              type="text"
              required
              value={formData.clientEmail}
              onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
              placeholder="e.g. nmc-export-bot@my-project-123.iam.gserviceaccount.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Google Drive Target Folder ID *
            </label>
            <input
              type="text"
              required
              value={formData.folderId}
              onChange={(e) => setFormData({ ...formData, folderId: e.target.value })}
              placeholder="e.g. 1aBcDeFgHiJkLmNoPqRsTuVwXyZ123456"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Found in the URL of your shared Google Drive folder: https://drive.google.com/drive/folders/<strong>[FOLDER_ID]</strong>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Service Account Private Key (RSA Private Key) *
            </label>
            <textarea
              rows={4}
              required
              value={formData.privateKey}
              onChange={(e) => setFormData({ ...formData, privateKey: e.target.value })}
              placeholder="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC...\n-----END PRIVATE KEY-----"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {saving ? 'Testing & Saving...' : 'Save & Test Drive Connection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
